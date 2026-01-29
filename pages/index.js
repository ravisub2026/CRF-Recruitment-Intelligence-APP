import React, { useState, useEffect } from 'react';
import { Briefcase, Target, FileText, Sparkles, Check, Play, Building2, DollarSign, MapPin, ArrowRight, Loader, List, Plus, Trash2, Eye } from 'lucide-react';

const RecruitmentAutomation = () => {
  const [view, setView] = useState('list'); // 'list' or 'workspace'
  const [positions, setPositions] = useState([]);
  const [currentPositionId, setCurrentPositionId] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showBrandingModal, setShowBrandingModal] = useState(false);
  const [branding, setBranding] = useState({
    companyName: 'Chicago Recruiting Forum',
    logoUrl: '',
    primaryColor: '#06b6d4',
    tagline: 'Intelligence Platform'
  });
  const [jobData, setJobData] = useState({
    title: '',
    location: '',
    type: 'Hybrid',
    baseCompensation: '',
    bonus: '',
    equity: '',
    description: ''
  });
  
  const [skillsAnalysis, setSkillsAnalysis] = useState(null);
  const [interviewGuide, setInterviewGuide] = useState(null);
  const [scorecard, setScorecard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [debugMode, setDebugMode] = useState(false);
  const [debugLogs, setDebugLogs] = useState([]);
  
  // Load positions from storage on mount
  useEffect(() => {
    loadPositions();
    loadBranding();
  }, []);
  
  const loadBranding = async () => {
    try {
      const result = await window.storage.get('app:branding');
      if (result && result.value) {
        setBranding(JSON.parse(result.value));
      }
    } catch (error) {
      console.log('Using default branding');
    }
  };
  
  const saveBranding = async () => {
    try {
      await window.storage.set('app:branding', JSON.stringify(branding));
      setShowBrandingModal(false);
      alert('Branding saved successfully!');
    } catch (error) {
      console.log('Branding saved to session only');
      setShowBrandingModal(false);
    }
  };

  const addDebugLog = (level, message, data = null) => {
    const timestamp = new Date().toLocaleTimeString();
    const log = { timestamp, level, message, data };
    console.log(`[${level.toUpperCase()}] ${message}`, data || '');
    if (debugMode) {
      setDebugLogs(prev => [...prev, log]);
    }
  };

  const clearDebugLogs = () => {
    setDebugLogs([]);
  };
  
  const loadPositions = async () => {
    try {
      const keys = await window.storage.list('position:');
      const loadedPositions = [];
      
      for (const key of keys.keys || []) {
        try {
          const result = await window.storage.get(key);
          if (result && result.value) {
            loadedPositions.push(JSON.parse(result.value));
          }
        } catch (e) {
          console.log('Skipping invalid position:', key);
        }
      }
      
      setPositions(loadedPositions.sort((a, b) => b.lastModified - a.lastModified));
    } catch (error) {
      console.log('Storage not available, using session-only mode');
      setPositions([]);
    }
  };
  
  const saveCurrentPosition = async () => {
    const position = {
      id: currentPositionId || `pos_${Date.now()}`,
      jobData,
      skillsAnalysis,
      interviewGuide,
      scorecard,
      currentStep,
      lastModified: Date.now(),
      createdAt: currentPositionId ? positions.find(p => p.id === currentPositionId)?.createdAt : Date.now()
    };
    
    try {
      await window.storage.set(`position:${position.id}`, JSON.stringify(position));
      await loadPositions();
      return position.id;
    } catch (error) {
      console.log('Storage not available, data will be lost on refresh');
      // Update in-memory only
      setPositions(prev => {
        const filtered = prev.filter(p => p.id !== position.id);
        return [position, ...filtered].sort((a, b) => b.lastModified - a.lastModified);
      });
      return position.id;
    }
  };
  
  const createNewPosition = () => {
    setCurrentPositionId(null);
    setJobData({
      title: '',
      location: '',
      type: 'Hybrid',
      baseCompensation: '',
      bonus: '',
      equity: '',
      description: ''
    });
    setSkillsAnalysis(null);
    setInterviewGuide(null);
    setScorecard(null);
    setCurrentStep(1);
    setView('workspace');
  };
  
  const loadPosition = (position) => {
    setCurrentPositionId(position.id);
    setJobData(position.jobData);
    setSkillsAnalysis(position.skillsAnalysis);
    setInterviewGuide(position.interviewGuide);
    setScorecard(position.scorecard);
    setCurrentStep(position.currentStep || 1);
    setView('workspace');
  };
  
  const deletePosition = async (positionId) => {
    if (!confirm('Delete this position? This cannot be undone.')) return;
    
    try {
      await window.storage.delete(`position:${positionId}`);
      await loadPositions();
      if (currentPositionId === positionId) {
        createNewPosition();
      }
    } catch (error) {
      setPositions(prev => prev.filter(p => p.id !== positionId));
    }
  };
  
  const steps = [
    { num: 1, title: 'Job Details', icon: Building2, complete: !!jobData.title && !!jobData.description },
    { num: 2, title: 'Skills Analysis', icon: Target, complete: !!skillsAnalysis },
    { num: 3, title: 'Interview Guide', icon: FileText, complete: !!interviewGuide },
    { num: 4, title: 'Scorecard', icon: Sparkles, complete: !!scorecard }
  ];

  const executeStep = async (stepNumber) => {
    setLoading(true);
    setError(null);
    if (debugMode) clearDebugLogs();
    
    try {
      if (stepNumber === 1) {
        // Save job details and move to next step
        const posId = await saveCurrentPosition();
        if (!currentPositionId) setCurrentPositionId(posId);
        setCurrentStep(2);
        setLoading(false);
        return;
      }
      
      if (stepNumber === 2) {
        // Execute Skills Analysis
        addDebugLog('info', '🚀 Starting Skills Analysis...');
        
        const requestBody = {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          messages: [{
            role: 'user',
            content: `As a talent acquisition expert, analyze this job and identify:
1. Top 3 critical skills required
2. Must-have requirements (non-negotiables)
3. Nice-to-have qualifications

Job Title: ${jobData.title}
Location: ${jobData.location}
Type: ${jobData.type}
Compensation: Base: ${jobData.baseCompensation}, Bonus: ${jobData.bonus}, Equity: ${jobData.equity}
Description: ${jobData.description}

IMPORTANT: Respond with ONLY valid JSON, no markdown formatting, no code blocks, no explanations.

Required JSON structure:
{
  "topSkills": [
    {"skill": "skill name", "rationale": "why critical", "yearsRequired": "3-5"}
  ],
  "mustHaves": ["requirement 1", "requirement 2"],
  "niceToHaves": ["qualification 1", "qualification 2"]
}`
          }]
        };
        
        addDebugLog('info', '📤 Sending API request...', { model: requestBody.model, max_tokens: requestBody.max_tokens });
        
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });
        
        const data = await response.json();
        addDebugLog('success', '✅ API Response received', { 
          status: response.status,
          contentBlocks: data.content?.length 
        });
        
        const content = data.content.find(c => c.type === 'text')?.text || '';
        addDebugLog('info', '📄 Raw AI response', { 
          length: content.length,
          preview: content.substring(0, 200) + '...',
          full: content
        });
        
        // Remove markdown code blocks if present
        let jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
          addDebugLog('info', '🔍 JSON extracted from response', { jsonLength: jsonMatch[0].length });
          
          try {
            const analysis = JSON.parse(jsonMatch[0]);
            addDebugLog('success', '✅ JSON parsed successfully', analysis);
            
            if (!analysis.topSkills || !analysis.mustHaves) {
              throw new Error('Invalid skills analysis structure - missing required fields');
            }
            
            addDebugLog('success', '✅ Validation passed - structure is valid');
            setSkillsAnalysis(analysis);
            setCurrentStep(3);
            setTimeout(() => saveCurrentPosition(), 100);
          } catch (parseError) {
            addDebugLog('error', '❌ JSON Parse Error', { 
              error: parseError.message,
              attemptedJson: jsonMatch[0].substring(0, 500)
            });
            throw new Error('Failed to parse skills analysis. Please try again.');
          }
        } else {
          addDebugLog('error', '❌ No valid JSON found in response', { rawContent: content });
          throw new Error('No valid JSON found in skills analysis response');
        }
      }
      
      if (stepNumber === 3) {
        // Execute Interview Guide Generation
        addDebugLog('info', '🚀 Starting Interview Guide Generation...');
        
        const requestBody = {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 3000,
          messages: [{
            role: 'user',
            content: `Create a comprehensive interview guide for this role:

Job: ${jobData.title}
Top Skills: ${skillsAnalysis?.topSkills?.map(s => s.skill).join(', ')}
Must-Haves: ${skillsAnalysis?.mustHaves?.join(', ')}

Include:
1. Interview structure (phone screen, technical, behavioral stages)
2. Specific questions for each top skill
3. Behavioral questions tied to must-haves
4. Red flags to watch for
5. Recommended interview duration and panel composition

IMPORTANT: Respond with ONLY valid JSON, no markdown formatting, no code blocks, no explanations.

Required JSON structure:
{
  "stages": [
    {"name": "stage name", "duration": "X min", "focus": "what to assess"}
  ],
  "technicalQuestions": [
    {"skill": "skill name", "questions": ["question 1", "question 2"]}
  ],
  "behavioralQuestions": ["question 1", "question 2"],
  "redFlags": ["flag 1", "flag 2"],
  "panelRecommendations": "who should interview"
}`
          }]
        };
        
        addDebugLog('info', '📤 Sending API request...', { model: requestBody.model, max_tokens: requestBody.max_tokens });
        
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });
        
        const data = await response.json();
        addDebugLog('success', '✅ API Response received', { 
          status: response.status,
          contentBlocks: data.content?.length 
        });
        
        const content = data.content.find(c => c.type === 'text')?.text || '';
        addDebugLog('info', '📄 Raw AI response', { 
          length: content.length,
          preview: content.substring(0, 200) + '...',
          full: content
        });
        
        let jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
          addDebugLog('info', '🔍 JSON extracted from response', { jsonLength: jsonMatch[0].length });
          
          try {
            const guide = JSON.parse(jsonMatch[0]);
            addDebugLog('success', '✅ JSON parsed successfully', guide);
            
            if (!guide.stages || !guide.technicalQuestions) {
              throw new Error('Invalid interview guide structure - missing required fields');
            }
            
            addDebugLog('success', '✅ Validation passed - structure is valid');
            setInterviewGuide(guide);
            setCurrentStep(4);
            setTimeout(() => saveCurrentPosition(), 100);
          } catch (parseError) {
            addDebugLog('error', '❌ JSON Parse Error', { 
              error: parseError.message,
              attemptedJson: jsonMatch[0].substring(0, 500)
            });
            throw new Error('Failed to parse interview guide. Please try again.');
          }
        } else {
          addDebugLog('error', '❌ No valid JSON found in response', { rawContent: content });
          throw new Error('No valid JSON found in interview guide response');
        }
      }
      
      if (stepNumber === 4) {
        // Execute Scorecard Generation
        addDebugLog('info', '🚀 Starting Scorecard Generation...');
        
        const requestBody = {
          model: 'claude-sonnet-4-20250514',
          max_tokens: 3000,
          messages: [{
            role: 'user',
            content: `Create a structured interview scorecard for ${jobData.title}.

Top Skills: ${skillsAnalysis?.topSkills?.map(s => s.skill).join(', ')}
Must-Haves: ${skillsAnalysis?.mustHaves?.join(', ')}

Create a scorecard with:
1. Weighted criteria (top skills weighted 40%, must-haves 30%, culture fit 20%, other 10%)
2. 1-5 rating scale with specific descriptors for each level
3. Evidence-based assessment prompts
4. Overall recommendation framework (Strong Hire, Hire, Maybe, No Hire)

IMPORTANT: Respond with ONLY valid JSON, no markdown formatting, no code blocks, no explanations.

Required JSON structure:
{
  "criteria": [
    {
      "name": "criterion name",
      "weight": 20,
      "ratingGuide": {
        "1": "Poor - description",
        "2": "Below Average - description",
        "3": "Average - description",
        "4": "Good - description",
        "5": "Excellent - description"
      },
      "evidencePrompts": ["what to look for 1", "what to look for 2"]
    }
  ],
  "recommendationThresholds": {
    "strongHire": "4.5-5.0",
    "hire": "3.5-4.4",
    "maybe": "2.5-3.4",
    "noHire": "1.0-2.4"
  },
  "calibrationNotes": "guidance for consistent scoring"
}`
          }]
        };
        
        addDebugLog('info', '📤 Sending API request...', { model: requestBody.model, max_tokens: requestBody.max_tokens });
        
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        });
        
        const data = await response.json();
        addDebugLog('success', '✅ API Response received', { 
          status: response.status,
          contentBlocks: data.content?.length 
        });
        
        const content = data.content.find(c => c.type === 'text')?.text || '';
        addDebugLog('info', '📄 Raw AI response', { 
          length: content.length,
          preview: content.substring(0, 200) + '...',
          full: content
        });
        
        // Try to extract JSON more aggressively
        let jsonStr = content;
        
        // Remove markdown code blocks if present
        jsonStr = jsonStr.replace(/```json\s*/g, '').replace(/```\s*/g, '');
        
        // Find the JSON object
        const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
        
        if (jsonMatch) {
          addDebugLog('info', '🔍 JSON extracted from response', { jsonLength: jsonMatch[0].length });
          
          try {
            const card = JSON.parse(jsonMatch[0]);
            addDebugLog('success', '✅ JSON parsed successfully', card);
            
            // Validate the structure
            if (!card.criteria || !Array.isArray(card.criteria)) {
              throw new Error('Invalid criteria structure - must be an array');
            }
            
            if (!card.recommendationThresholds) {
              throw new Error('Missing recommendation thresholds');
            }
            
            addDebugLog('success', '✅ Validation passed - structure is valid');
            setScorecard(card);
            // Auto-save after successful generation
            setTimeout(() => saveCurrentPosition(), 100);
          } catch (parseError) {
            addDebugLog('error', '❌ JSON Parse Error', { 
              error: parseError.message,
              attemptedJson: jsonMatch[0].substring(0, 500)
            });
            throw new Error('Failed to parse scorecard. ' + parseError.message);
          }
        } else {
          addDebugLog('error', '❌ No valid JSON found in response', { rawContent: content });
          throw new Error('No valid scorecard data found in response. Please try again.');
        }
      }
    } catch (error) {
      console.error('Execution error:', error);
      setError(error.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const exportToPDF = async () => {
    if (!jobData.title) {
      alert('Please save a position first');
      return;
    }

    setLoading(true);

    try {
      // Dynamically import pdf-lib
      const { PDFDocument, rgb, StandardFonts } = await import('https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js');

      const pdfDoc = await PDFDocument.create();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      let page = pdfDoc.addPage([612, 792]); // Letter size
      const { width, height } = page.getSize();
      let yPos = height - 50;

      // Parse brand color
      const hexToRgb = (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? rgb(
          parseInt(result[1], 16) / 255,
          parseInt(result[2], 16) / 255,
          parseInt(result[3], 16) / 255
        ) : rgb(0.02, 0.71, 0.83);
      };
      const brandColor = hexToRgb(branding.primaryColor);

      // Add logo if provided
      if (branding.logoUrl) {
        try {
          const logoResponse = await fetch(branding.logoUrl);
          const logoBytes = await logoResponse.arrayBuffer();
          const logoImage = branding.logoUrl.toLowerCase().endsWith('.png') 
            ? await pdfDoc.embedPng(logoBytes)
            : await pdfDoc.embedJpg(logoBytes);
          
          const logoHeight = 40;
          const logoWidth = (logoImage.width / logoImage.height) * logoHeight;
          
          page.drawImage(logoImage, {
            x: 50,
            y: yPos - logoHeight,
            width: logoWidth,
            height: logoHeight
          });
          
          yPos -= logoHeight + 20;
        } catch (error) {
          console.log('Logo could not be loaded, continuing without it');
        }
      }

      // Company name and tagline
      page.drawText(branding.companyName, {
        x: 50,
        y: yPos,
        size: 14,
        font: boldFont,
        color: brandColor
      });
      yPos -= 20;

      if (branding.tagline) {
        page.drawText(branding.tagline, {
          x: 50,
          y: yPos,
          size: 10,
          font: font,
          color: rgb(0.4, 0.4, 0.4)
        });
        yPos -= 30;
      }

      // Helper function to add text
      const addText = (text, options = {}) => {
        const {
          size = 11,
          font: textFont = font,
          color = rgb(0, 0, 0),
          maxWidth = width - 100,
          lineHeight = size * 1.2
        } = options;

        const words = text.split(' ');
        let line = '';
        const lines = [];

        words.forEach(word => {
          const testLine = line + word + ' ';
          const testWidth = textFont.widthOfTextAtSize(testLine, size);
          if (testWidth > maxWidth && line !== '') {
            lines.push(line);
            line = word + ' ';
          } else {
            line = testLine;
          }
        });
        if (line) lines.push(line);

        lines.forEach(l => {
          if (yPos < 50) {
            page = pdfDoc.addPage([612, 792]);
            yPos = height - 50;
          }
          page.drawText(l.trim(), { x: 50, y: yPos, size, font: textFont, color });
          yPos -= lineHeight;
        });

        return yPos;
      };

      // Title
      page.drawText('RECRUITMENT INTELLIGENCE REPORT', {
        x: 50,
        y: yPos,
        size: 20,
        font: boldFont,
        color: brandColor
      });
      yPos -= 10;
      
      // Decorative line
      page.drawLine({
        start: { x: 50, y: yPos },
        end: { x: width - 50, y: yPos },
        thickness: 2,
        color: brandColor
      });
      yPos -= 30;

      // Job Details
      page.drawText(jobData.title || 'Untitled Position', {
        x: 50,
        y: yPos,
        size: 16,
        font: boldFont
      });
      yPos -= 25;

      if (jobData.location) {
        addText(`Location: ${jobData.location}`, { size: 10 });
        yPos -= 5;
      }
      if (jobData.type) {
        addText(`Type: ${jobData.type}`, { size: 10 });
        yPos -= 5;
      }
      if (jobData.baseCompensation) {
        addText(`Base: ${jobData.baseCompensation}`, { size: 10 });
        yPos -= 5;
      }
      yPos -= 15;

      // Skills Analysis
      if (skillsAnalysis) {
        page.drawText('CRITICAL SKILLS', {
          x: 50,
          y: yPos,
          size: 14,
          font: boldFont,
          color: brandColor
        });
        yPos -= 25;

        skillsAnalysis.topSkills?.forEach((skill, idx) => {
          addText(`${idx + 1}. ${skill.skill} (${skill.yearsRequired})`, {
            font: boldFont,
            size: 11
          });
          yPos -= 5;
          addText(skill.rationale, { size: 10 });
          yPos -= 15;
        });

        yPos -= 10;
        page.drawText('MUST-HAVES', {
          x: 50,
          y: yPos,
          size: 14,
          font: boldFont,
          color: rgb(0.96, 0.25, 0.37)
        });
        yPos -= 25;

        skillsAnalysis.mustHaves?.forEach(item => {
          addText(`• ${item}`, { size: 10 });
          yPos -= 5;
        });

        yPos -= 10;
        page.drawText('NICE-TO-HAVES', {
          x: 50,
          y: yPos,
          size: 14,
          font: boldFont,
          color: rgb(0.06, 0.73, 0.51)
        });
        yPos -= 25;

        skillsAnalysis.niceToHaves?.forEach(item => {
          addText(`• ${item}`, { size: 10 });
          yPos -= 5;
        });
        yPos -= 20;
      }

      // Interview Guide
      if (interviewGuide) {
        if (yPos < 200) {
          page = pdfDoc.addPage([612, 792]);
          yPos = height - 50;
        }

        page.drawText('INTERVIEW GUIDE', {
          x: 50,
          y: yPos,
          size: 14,
          font: boldFont,
          color: brandColor
        });
        yPos -= 25;

        interviewGuide.stages?.forEach(stage => {
          addText(`${stage.name} (${stage.duration})`, { font: boldFont, size: 11 });
          yPos -= 5;
          addText(stage.focus, { size: 10 });
          yPos -= 15;
        });

        yPos -= 10;
        page.drawText('TECHNICAL QUESTIONS', {
          x: 50,
          y: yPos,
          size: 12,
          font: boldFont
        });
        yPos -= 20;

        interviewGuide.technicalQuestions?.forEach(tq => {
          addText(tq.skill, { font: boldFont, size: 11 });
          yPos -= 5;
          tq.questions?.forEach((q, idx) => {
            addText(`${idx + 1}. ${q}`, { size: 10 });
            yPos -= 5;
          });
          yPos -= 10;
        });
      }

      // Scorecard
      if (scorecard) {
        if (yPos < 200) {
          page = pdfDoc.addPage([612, 792]);
          yPos = height - 50;
        }

        page.drawText('INTERVIEW SCORECARD', {
          x: 50,
          y: yPos,
          size: 14,
          font: boldFont,
          color: brandColor
        });
        yPos -= 25;

        scorecard.criteria?.forEach(criterion => {
          addText(`${criterion.name} (Weight: ${criterion.weight}%)`, {
            font: boldFont,
            size: 11
          });
          yPos -= 20;
        });

        yPos -= 10;
        addText('Calibration: ' + scorecard.calibrationNotes, { size: 10 });
      }

      // Footer on all pages
      const pages = pdfDoc.getPages();
      pages.forEach((p, idx) => {
        p.drawText(`${branding.companyName} • Page ${idx + 1} of ${pages.length}`, {
          x: 50,
          y: 30,
          size: 8,
          font: font,
          color: rgb(0.5, 0.5, 0.5)
        });
      });

      // Save and download
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${jobData.title?.replace(/[^a-z0-9]/gi, '_') || 'recruitment_package'}.pdf`;
      link.click();
      URL.revokeObjectURL(url);

      alert('PDF exported successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      alert('Error creating PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const shareViaEmail = () => {
    if (!jobData.title) {
      alert('Please save a position first');
      return;
    }

    const subject = encodeURIComponent(`Recruitment Package: ${jobData.title}`);
    
    let body = `RECRUITMENT INTELLIGENCE REPORT\n\n`;
    body += `Position: ${jobData.title}\n`;
    if (jobData.location) body += `Location: ${jobData.location}\n`;
    if (jobData.type) body += `Type: ${jobData.type}\n`;
    if (jobData.baseCompensation) body += `Base: ${jobData.baseCompensation}\n`;
    body += `\n`;

    if (skillsAnalysis) {
      body += `CRITICAL SKILLS:\n`;
      skillsAnalysis.topSkills?.forEach((skill, idx) => {
        body += `${idx + 1}. ${skill.skill} (${skill.yearsRequired})\n`;
        body += `   ${skill.rationale}\n\n`;
      });

      body += `\nMUST-HAVES:\n`;
      skillsAnalysis.mustHaves?.forEach(item => {
        body += `• ${item}\n`;
      });

      body += `\nNICE-TO-HAVES:\n`;
      skillsAnalysis.niceToHaves?.forEach(item => {
        body += `• ${item}\n`;
      });
    }

    if (interviewGuide) {
      body += `\n\nINTERVIEW STAGES:\n`;
      interviewGuide.stages?.forEach(stage => {
        body += `${stage.name} (${stage.duration}) - ${stage.focus}\n`;
      });
    }

    body += `\n\nGenerated by Chicago Recruiting Forum Intelligence Platform\n`;
    
    const mailtoLink = `mailto:?subject=${subject}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoLink;
  };

  // Helper function to format dates
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };
  
  // Helper function to get completion percentage
  const getCompletionPercentage = (position) => {
    let completed = 0;
    if (position.jobData?.title && position.jobData?.description) completed += 25;
    if (position.skillsAnalysis) completed += 25;
    if (position.interviewGuide) completed += 25;
    if (position.scorecard) completed += 25;
    return completed;
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0e1a',
      fontFamily: '"DM Sans", -apple-system, system-ui, sans-serif',
      color: '#e2e8f0',
      padding: '0'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@600;700;800&family=Fira+Code:wght@400;500&display=swap');
        
        * { box-sizing: border-box; margin: 0; padding: 0; }
        
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        
        @keyframes slideRight {
          from { width: 0; }
          to { width: 100%; }
        }
        
        .fade-up { animation: fadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
        .pulse { animation: pulse 2s ease-in-out infinite; }
        
        input, textarea, select {
          background: rgba(255, 255, 255, 0.03);
          border: 2px solid rgba(255, 255, 255, 0.08);
          color: #e2e8f0;
          padding: 1rem;
          border-radius: 12px;
          width: 100%;
          font-family: inherit;
          font-size: 0.95rem;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
        }
        
        input:focus, textarea:focus, select:focus {
          outline: none;
          border-color: #06b6d4;
          background: rgba(6, 182, 212, 0.05);
          box-shadow: 0 0 0 4px rgba(6, 182, 212, 0.08);
        }
        
        input::placeholder, textarea::placeholder {
          color: rgba(226, 232, 240, 0.3);
        }
        
        .execute-btn {
          background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
          border: none;
          color: white;
          padding: 1.25rem 2.5rem;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1.05rem;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.22, 1, 0.36, 1);
          font-family: 'Syne', sans-serif;
          display: inline-flex;
          align-items: center;
          gap: 0.75rem;
          position: relative;
          overflow: hidden;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .execute-btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transition: left 0.5s;
        }
        
        .execute-btn:hover::before {
          left: 100%;
        }
        
        .execute-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 20px 40px rgba(6, 182, 212, 0.3);
        }
        
        .execute-btn:active:not(:disabled) {
          transform: translateY(-1px);
        }
        
        .execute-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        
        .secondary-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 2px solid rgba(255, 255, 255, 0.1);
          color: #e2e8f0;
          padding: 0.75rem 1.5rem;
          border-radius: 10px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-family: inherit;
        }
        
        .secondary-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateY(-2px);
        }
        
        .danger-btn {
          background: rgba(244, 63, 94, 0.1);
          border: 2px solid rgba(244, 63, 94, 0.3);
          color: #f43f5e;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
        }
        
        .danger-btn:hover {
          background: rgba(244, 63, 94, 0.2);
          border-color: rgba(244, 63, 94, 0.5);
        }
        
        .step-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.25rem;
          background: rgba(255, 255, 255, 0.02);
          border: 2px solid rgba(255, 255, 255, 0.06);
          border-radius: 50px;
          font-size: 0.9rem;
          font-weight: 600;
          transition: all 0.3s;
        }
        
        .step-indicator.active {
          background: rgba(6, 182, 212, 0.15);
          border-color: #06b6d4;
          box-shadow: 0 0 30px rgba(6, 182, 212, 0.2);
        }
        
        .step-indicator.complete {
          background: rgba(16, 185, 129, 0.15);
          border-color: #10b981;
        }
        
        .form-card {
          background: rgba(255, 255, 255, 0.02);
          border: 2px solid rgba(255, 255, 255, 0.06);
          border-radius: 24px;
          padding: 3rem;
          margin-bottom: 2rem;
          backdrop-filter: blur(20px);
        }
        
        .position-card {
          background: rgba(255, 255, 255, 0.02);
          border: 2px solid rgba(255, 255, 255, 0.06);
          border-radius: 16px;
          padding: 1.5rem;
          margin-bottom: 1rem;
          transition: all 0.3s;
          cursor: pointer;
        }
        
        .position-card:hover {
          background: rgba(255, 255, 255, 0.04);
          border-color: rgba(6, 182, 212, 0.3);
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(6, 182, 212, 0.15);
        }
        
        .result-card {
          background: linear-gradient(135deg, rgba(6, 182, 212, 0.05) 0%, rgba(8, 145, 178, 0.05) 100%);
          border: 2px solid rgba(6, 182, 212, 0.2);
          border-radius: 20px;
          padding: 2rem;
          margin-bottom: 1.5rem;
        }
        
        label {
          display: block;
          margin-bottom: 0.75rem;
          font-weight: 600;
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 1px;
          color: #94a3b8;
        }
        
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
        
        @media (max-width: 768px) {
          .grid-2, .grid-3 { grid-template-columns: 1fr; }
        }
        
        .section-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.75rem;
          font-weight: 800;
          margin-bottom: 0.5rem;
          background: linear-gradient(135deg, #06b6d4 0%, #10b981 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .badge {
          display: inline-block;
          padding: 0.5rem 1rem;
          border-radius: 50px;
          font-size: 0.8rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        
        .badge-cyan {
          background: rgba(6, 182, 212, 0.15);
          color: #06b6d4;
          border: 2px solid rgba(6, 182, 212, 0.3);
        }
        
        .badge-emerald {
          background: rgba(16, 185, 129, 0.15);
          color: #10b981;
          border: 2px solid rgba(16, 185, 129, 0.3);
        }
        
        .badge-rose {
          background: rgba(244, 63, 94, 0.15);
          color: #f43f5e;
          border: 2px solid rgba(244, 63, 94, 0.3);
        }
        
        .badge-amber {
          background: rgba(251, 191, 36, 0.15);
          color: #fbbf24;
          border: 2px solid rgba(251, 191, 36, 0.3);
        }
        
        .progress-bar {
          width: 100%;
          height: 6px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
          overflow: hidden;
          margin-top: 1rem;
        }
        
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #06b6d4, #10b981);
          border-radius: 10px;
          transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.1) 0%, rgba(8, 145, 178, 0.05) 100%)',
        borderBottom: '2px solid rgba(6, 182, 212, 0.2)',
        padding: '2.5rem 0'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
          <div className="fade-up" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
              {branding.logoUrl ? (
                <img 
                  src={branding.logoUrl} 
                  alt="Logo" 
                  style={{ 
                    height: '60px', 
                    width: 'auto',
                    objectFit: 'contain',
                    borderRadius: '8px'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <div style={{
                  width: '60px',
                  height: '60px',
                  background: `linear-gradient(135deg, ${branding.primaryColor} 0%, ${branding.primaryColor}dd 100%)`,
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: `0 10px 30px ${branding.primaryColor}50`
                }}>
                  <Briefcase size={32} color="white" />
                </div>
              )}
              <div>
                <h1 style={{
                  fontSize: '2.75rem',
                  fontWeight: '800',
                  fontFamily: "'Syne', sans-serif",
                  letterSpacing: '-0.02em',
                  background: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  {branding.companyName}
                </h1>
                <p style={{ color: '#64748b', fontSize: '1.1rem', fontWeight: '500' }}>
                  {branding.tagline}
                </p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button 
                className={debugMode ? "execute-btn" : "secondary-btn"}
                onClick={() => setDebugMode(!debugMode)}
                title="Toggle Debug Mode"
                style={debugMode ? { padding: '0.75rem 1.5rem' } : {}}
              >
                <Sparkles size={20} />
                Debug {debugMode ? 'ON' : 'OFF'}
              </button>
              <button 
                className="secondary-btn" 
                onClick={() => setShowBrandingModal(true)}
                title="Customize Branding"
              >
                <Sparkles size={20} />
                Branding
              </button>
              {view === 'workspace' && (
                <button className="secondary-btn" onClick={() => { saveCurrentPosition(); setView('list'); }}>
                  <List size={20} />
                  All Positions
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Branding Modal */}
      {showBrandingModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.8)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '2rem'
        }} onClick={() => setShowBrandingModal(false)}>
          <div 
            className="form-card" 
            style={{ maxWidth: '600px', width: '100%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="section-title" style={{ marginBottom: '1.5rem' }}>
              Custom Branding
            </h2>
            <p style={{ color: '#64748b', marginBottom: '2rem' }}>
              Personalize your PDFs and reports with your company branding
            </p>

            <div style={{ marginBottom: '1.5rem' }}>
              <label>Company Name *</label>
              <input 
                type="text"
                value={branding.companyName}
                onChange={(e) => setBranding({...branding, companyName: e.target.value})}
                placeholder="Chicago Recruiting Forum"
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label>Tagline</label>
              <input 
                type="text"
                value={branding.tagline}
                onChange={(e) => setBranding({...branding, tagline: e.target.value})}
                placeholder="Intelligence Platform"
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label>Logo URL (Optional)</label>
              <input 
                type="url"
                value={branding.logoUrl}
                onChange={(e) => setBranding({...branding, logoUrl: e.target.value})}
                placeholder="https://example.com/logo.png"
              />
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
                Tip: Use a PNG with transparent background (recommended: 200x60px)
              </p>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label>Primary Brand Color</label>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                <input 
                  type="color"
                  value={branding.primaryColor}
                  onChange={(e) => setBranding({...branding, primaryColor: e.target.value})}
                  style={{ 
                    width: '80px', 
                    height: '50px', 
                    cursor: 'pointer',
                    border: '2px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px'
                  }}
                />
                <input 
                  type="text"
                  value={branding.primaryColor}
                  onChange={(e) => setBranding({...branding, primaryColor: e.target.value})}
                  placeholder="#06b6d4"
                  style={{ flex: 1 }}
                />
              </div>
            </div>

            <div style={{
              background: 'rgba(6, 182, 212, 0.05)',
              border: '2px solid rgba(6, 182, 212, 0.2)',
              borderRadius: '12px',
              padding: '1.5rem',
              marginBottom: '2rem'
            }}>
              <h4 style={{ fontWeight: '600', marginBottom: '1rem', fontSize: '0.95rem' }}>
                Preview
              </h4>
              <div style={{ 
                background: 'white', 
                padding: '2rem', 
                borderRadius: '8px',
                color: '#000'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  {branding.logoUrl ? (
                    <img 
                      src={branding.logoUrl} 
                      alt="Logo" 
                      style={{ height: '40px', width: 'auto' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  ) : (
                    <div style={{
                      width: '40px',
                      height: '40px',
                      background: branding.primaryColor,
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <Briefcase size={24} color="white" />
                    </div>
                  )}
                  <div>
                    <div style={{ 
                      fontWeight: '700', 
                      fontSize: '1.1rem',
                      color: branding.primaryColor
                    }}>
                      {branding.companyName}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#666' }}>
                      {branding.tagline}
                    </div>
                  </div>
                </div>
                <div style={{ 
                  borderTop: `2px solid ${branding.primaryColor}`,
                  paddingTop: '1rem',
                  marginTop: '1rem'
                }}>
                  <div style={{ fontWeight: '600', fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                    RECRUITMENT INTELLIGENCE REPORT
                  </div>
                  <div style={{ fontSize: '0.9rem', color: '#666' }}>
                    Sample Position Title
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button 
                className="secondary-btn"
                onClick={() => setShowBrandingModal(false)}
              >
                Cancel
              </button>
              <button 
                className="execute-btn"
                onClick={saveBranding}
                style={{ padding: '0.75rem 1.5rem' }}
              >
                <Check size={18} />
                Save Branding
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Debug Panel */}
      {debugMode && debugLogs.length > 0 && (
        <div style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          maxHeight: '40vh',
          background: 'rgba(10, 14, 26, 0.98)',
          border: '2px solid #06b6d4',
          borderBottom: 'none',
          zIndex: 999,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid rgba(6, 182, 212, 0.3)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(6, 182, 212, 0.1)'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#06b6d4', fontFamily: "'Fira Code', monospace" }}>
              🐛 DEBUG CONSOLE ({debugLogs.length} logs)
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                className="secondary-btn" 
                onClick={clearDebugLogs}
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                Clear Logs
              </button>
              <button 
                className="secondary-btn" 
                onClick={() => setDebugMode(false)}
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                Close
              </button>
            </div>
          </div>
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem',
            fontFamily: "'Fira Code', monospace",
            fontSize: '0.85rem',
            lineHeight: '1.6'
          }}>
            {debugLogs.map((log, idx) => (
              <div 
                key={idx} 
                style={{
                  marginBottom: '0.75rem',
                  padding: '0.75rem',
                  background: log.level === 'error' ? 'rgba(244, 63, 94, 0.1)' :
                             log.level === 'success' ? 'rgba(16, 185, 129, 0.1)' :
                             'rgba(6, 182, 212, 0.05)',
                  border: `1px solid ${
                    log.level === 'error' ? 'rgba(244, 63, 94, 0.3)' :
                    log.level === 'success' ? 'rgba(16, 185, 129, 0.3)' :
                    'rgba(6, 182, 212, 0.2)'
                  }`,
                  borderRadius: '6px'
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.25rem' }}>
                  <span style={{ color: '#64748b', minWidth: '80px' }}>{log.timestamp}</span>
                  <span style={{
                    color: log.level === 'error' ? '#f43f5e' :
                           log.level === 'success' ? '#10b981' :
                           '#06b6d4',
                    fontWeight: '700',
                    minWidth: '80px'
                  }}>
                    [{log.level.toUpperCase()}]
                  </span>
                  <span style={{ color: '#e2e8f0', flex: 1 }}>{log.message}</span>
                </div>
                {log.data && (
                  <details style={{ marginTop: '0.5rem', marginLeft: '170px', cursor: 'pointer' }}>
                    <summary style={{ color: '#94a3b8', fontSize: '0.8rem', userSelect: 'none' }}>
                      📦 View Data
                    </summary>
                    <pre style={{
                      marginTop: '0.5rem',
                      padding: '0.75rem',
                      background: 'rgba(0, 0, 0, 0.4)',
                      borderRadius: '4px',
                      color: '#cbd5e1',
                      fontSize: '0.75rem',
                      overflowX: 'auto',
                      maxHeight: '200px',
                      overflowY: 'auto'
                    }}>
                      {JSON.stringify(log.data, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Positions List View */}
      {view === 'list' && (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>
          <div className="fade-up">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <div>
                <h2 className="section-title">Your Positions</h2>
                <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                  {positions.length} position{positions.length !== 1 ? 's' : ''} saved
                </p>
              </div>
              <button className="execute-btn" onClick={createNewPosition}>
                <Plus size={20} />
                New Position
              </button>
            </div>

            {positions.length === 0 ? (
              <div style={{
                background: 'rgba(6, 182, 212, 0.05)',
                border: '2px dashed rgba(6, 182, 212, 0.3)',
                borderRadius: '16px',
                padding: '4rem 2rem',
                textAlign: 'center'
              }}>
                <Briefcase size={64} style={{ color: '#06b6d4', marginBottom: '1.5rem', opacity: 0.5 }} />
                <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.75rem' }}>
                  No Positions Yet
                </h3>
                <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '1.05rem' }}>
                  Create your first position to start building interview guides and scorecards
                </p>
                <button className="execute-btn" onClick={createNewPosition}>
                  <Plus size={20} />
                  Create First Position
                </button>
              </div>
            ) : (
              <div>
                {positions.map((position) => {
                  const completion = getCompletionPercentage(position);
                  return (
                    <div key={position.id} className="position-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                        <div style={{ flex: 1 }}>
                          <h3 style={{
                            fontSize: '1.4rem',
                            fontWeight: '700',
                            marginBottom: '0.5rem',
                            fontFamily: "'Syne', sans-serif"
                          }}>
                            {position.jobData.title || 'Untitled Position'}
                          </h3>
                          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                            {position.jobData.location && (
                              <span style={{ color: '#64748b', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <MapPin size={14} /> {position.jobData.location}
                              </span>
                            )}
                            {position.jobData.type && (
                              <span className="badge badge-cyan" style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem' }}>
                                {position.jobData.type}
                              </span>
                            )}
                          </div>
                          <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                            Last modified: {formatDate(position.lastModified)}
                          </p>
                        </div>
                      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <button
                          className="secondary-btn"
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            loadPosition(position);
                            // Wait for state to update, then export
                            setTimeout(() => exportToPDF(), 500);
                          }}
                          style={{ padding: '0.5rem 1rem' }}
                          title="Export to PDF"
                        >
                          <FileText size={16} />
                        </button>
                        <button
                          className="secondary-btn"
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            loadPosition(position);
                            setTimeout(() => shareViaEmail(), 500);
                          }}
                          style={{ padding: '0.5rem 1rem' }}
                          title="Share via Email"
                        >
                          <Sparkles size={16} />
                        </button>
                        <button
                          className="secondary-btn"
                          onClick={(e) => { e.stopPropagation(); loadPosition(position); }}
                          style={{ padding: '0.5rem 1rem' }}
                        >
                          <Eye size={16} />
                          Open
                        </button>
                        <button
                          className="danger-btn"
                          onClick={(e) => { e.stopPropagation(); deletePosition(position.id); }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      </div>
                      
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                          <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '600' }}>
                            COMPLETION
                          </span>
                          <span style={{ color: '#06b6d4', fontSize: '0.85rem', fontWeight: '700' }}>
                            {completion}%
                          </span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${completion}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Workspace View */}
      {view === 'workspace' && (
        <>
          {/* Progress Steps */}
          <div style={{ background: 'rgba(255, 255, 255, 0.01)', padding: '2rem 0', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                {steps.map((step, idx) => {
                  const Icon = step.icon;
                  const isActive = currentStep === step.num;
                  const isComplete = step.complete;
                  
                  return (
                    <div key={step.num} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <div
                        className={`step-indicator ${isActive ? 'active' : ''} ${isComplete ? 'complete' : ''}`}
                        style={{ cursor: isComplete ? 'pointer' : 'default' }}
                        onClick={() => isComplete && setCurrentStep(step.num)}
                      >
                        <div style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: isComplete ? '#10b981' : isActive ? '#06b6d4' : 'rgba(255,255,255,0.05)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: '700',
                          fontSize: '0.9rem'
                        }}>
                          {isComplete ? <Check size={18} /> : step.num}
                        </div>
                        <Icon size={18} />
                        <span>{step.title}</span>
                      </div>
                      {idx < steps.length - 1 && (
                        <ArrowRight size={20} style={{ color: 'rgba(255,255,255,0.2)' }} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>
        
        {/* Step 1: Job Details */}
        {currentStep === 1 && (
          <div className="fade-up">
            <div className="form-card">
              <div style={{ marginBottom: '2.5rem' }}>
                <h2 className="section-title">Step 1: Job Details</h2>
                <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                  Enter the essential information about the role you're hiring for
                </p>
              </div>
              
              <div style={{ marginBottom: '2rem' }}>
                <label>Job Title *</label>
                <input 
                  type="text"
                  value={jobData.title}
                  onChange={(e) => setJobData({...jobData, title: e.target.value})}
                  placeholder="e.g., Senior Full Stack Engineer"
                />
              </div>

              <div className="grid-2" style={{ marginBottom: '2rem' }}>
                <div>
                  <label><MapPin size={14} style={{ display: 'inline', marginRight: '0.5rem' }} />Location</label>
                  <input 
                    type="text"
                    value={jobData.location}
                    onChange={(e) => setJobData({...jobData, location: e.target.value})}
                    placeholder="San Francisco, CA"
                  />
                </div>
                
                <div>
                  <label>Work Type</label>
                  <select 
                    value={jobData.type}
                    onChange={(e) => setJobData({...jobData, type: e.target.value})}
                  >
                    <option>Remote</option>
                    <option>Hybrid</option>
                    <option>Onsite</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <DollarSign size={14} /> Compensation Package
                </label>
                
                <div className="grid-3">
                  <div>
                    <input 
                      type="text"
                      value={jobData.baseCompensation}
                      onChange={(e) => setJobData({...jobData, baseCompensation: e.target.value})}
                      placeholder="Base: $120k - $160k"
                    />
                  </div>
                  
                  <div>
                    <input 
                      type="text"
                      value={jobData.bonus}
                      onChange={(e) => setJobData({...jobData, bonus: e.target.value})}
                      placeholder="Bonus: 15% target"
                    />
                  </div>
                  
                  <div>
                    <input 
                      type="text"
                      value={jobData.equity}
                      onChange={(e) => setJobData({...jobData, equity: e.target.value})}
                      placeholder="Equity: 0.1% - 0.25%"
                    />
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '2.5rem' }}>
                <label>Full Job Description *</label>
                <textarea 
                  value={jobData.description}
                  onChange={(e) => setJobData({...jobData, description: e.target.value})}
                  placeholder="Paste the complete job description including responsibilities, requirements, qualifications, and any other relevant details..."
                  rows="12"
                  style={{ fontFamily: '"Fira Code", monospace', fontSize: '0.9rem', lineHeight: '1.6' }}
                />
              </div>

              <button 
                className="execute-btn"
                onClick={() => executeStep(1)}
                disabled={!jobData.title || !jobData.description}
              >
                <Play size={20} fill="white" />
                Continue to Skills Analysis
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Skills Analysis */}
        {currentStep === 2 && (
          <div className="fade-up">
            {!skillsAnalysis ? (
              <div className="form-card">
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 className="section-title">Step 2: Skills Analysis</h2>
                  <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                    AI will analyze the job description to identify critical skills and requirements
                  </p>
                </div>

                <div style={{
                  background: 'rgba(6, 182, 212, 0.05)',
                  border: '2px dashed rgba(6, 182, 212, 0.3)',
                  borderRadius: '16px',
                  padding: '2.5rem',
                  textAlign: 'center',
                  marginBottom: '2rem'
                }}>
                  <Target size={48} style={{ color: '#06b6d4', marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                    Ready to Analyze: {jobData.title}
                  </h3>
                  <p style={{ color: '#64748b', marginBottom: '0.5rem' }}>
                    AI will identify:
                  </p>
                  <ul style={{ listStyle: 'none', padding: 0, color: '#94a3b8', fontSize: '0.95rem' }}>
                    <li>✓ Top 3 critical skills with experience requirements</li>
                    <li>✓ Must-have (non-negotiable) requirements</li>
                    <li>✓ Nice-to-have qualifications</li>
                  </ul>
                </div>

                {error && (
                  <div style={{
                    background: 'rgba(244, 63, 94, 0.1)',
                    border: '2px solid rgba(244, 63, 94, 0.3)',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: '2rem'
                  }}>
                    <h4 style={{ color: '#f43f5e', marginBottom: '0.5rem', fontWeight: '600' }}>
                      Error
                    </h4>
                    <p style={{ color: '#cbd5e1', marginBottom: '1rem' }}>
                      {error}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                      Check browser console (F12) for detailed logs.
                    </p>
                  </div>
                )}

                <button 
                  className="execute-btn"
                  onClick={() => executeStep(2)}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader size={20} className="pulse" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Play size={20} fill="white" />
                      Execute Skills Analysis
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 className="section-title">Skills Analysis Results</h2>
                  <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                    For {jobData.title}
                  </p>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#06b6d4' }}>
                    Top 3 Critical Skills
                  </h3>
                  {skillsAnalysis.topSkills?.map((skill, idx) => (
                    <div key={idx} className="result-card">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                        <h4 style={{ fontSize: '1.4rem', fontWeight: '700', fontFamily: "'Syne', sans-serif" }}>
                          {idx + 1}. {skill.skill}
                        </h4>
                        <span className="badge badge-cyan">{skill.yearsRequired} years</span>
                      </div>
                      <p style={{ color: '#cbd5e1', lineHeight: '1.7', fontSize: '1.05rem' }}>{skill.rationale}</p>
                    </div>
                  ))}
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#f43f5e' }}>
                    Must-Haves (Non-Negotiables)
                  </h3>
                  <div className="result-card" style={{
                    background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.05) 0%, rgba(225, 29, 72, 0.05) 100%)',
                    borderColor: 'rgba(244, 63, 94, 0.2)'
                  }}>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                      {skillsAnalysis.mustHaves?.map((item, idx) => (
                        <li key={idx} style={{
                          padding: '1rem 0',
                          borderBottom: idx < skillsAnalysis.mustHaves.length - 1 ? '1px solid rgba(244, 63, 94, 0.1)' : 'none',
                          fontSize: '1.05rem',
                          color: '#e2e8f0'
                        }}>
                          <span style={{ color: '#f43f5e', marginRight: '0.75rem', fontWeight: '700' }}>▸</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div style={{ marginBottom: '3rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#10b981' }}>
                    Nice-to-Haves
                  </h3>
                  <div className="result-card" style={{
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(5, 150, 105, 0.05) 100%)',
                    borderColor: 'rgba(16, 185, 129, 0.2)'
                  }}>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                      {skillsAnalysis.niceToHaves?.map((item, idx) => (
                        <li key={idx} style={{
                          padding: '1rem 0',
                          borderBottom: idx < skillsAnalysis.niceToHaves.length - 1 ? '1px solid rgba(16, 185, 129, 0.1)' : 'none',
                          fontSize: '1.05rem',
                          color: '#cbd5e1'
                        }}>
                          <span style={{ color: '#10b981', marginRight: '0.75rem' }}>✓</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button 
                  className="execute-btn"
                  onClick={() => setCurrentStep(3)}
                >
                  Continue to Interview Guide
                  <ArrowRight size={20} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Interview Guide */}
        {currentStep === 3 && skillsAnalysis && (
          <div className="fade-up">
            {!interviewGuide ? (
              <div className="form-card">
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 className="section-title">Step 3: Interview Guide</h2>
                  <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                    Generate a comprehensive interview framework based on the skills analysis
                  </p>
                </div>

                <div style={{
                  background: 'rgba(6, 182, 212, 0.05)',
                  border: '2px dashed rgba(6, 182, 212, 0.3)',
                  borderRadius: '16px',
                  padding: '2.5rem',
                  textAlign: 'center',
                  marginBottom: '2rem'
                }}>
                  <FileText size={48} style={{ color: '#06b6d4', marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                    Ready to Generate Interview Guide
                  </h3>
                  <p style={{ color: '#64748b', marginBottom: '0.5rem' }}>
                    AI will create:
                  </p>
                  <ul style={{ listStyle: 'none', padding: 0, color: '#94a3b8', fontSize: '0.95rem' }}>
                    <li>✓ Multi-stage interview structure</li>
                    <li>✓ Skill-specific technical questions</li>
                    <li>✓ Behavioral questions for must-haves</li>
                    <li>✓ Red flags and panel recommendations</li>
                  </ul>
                </div>

                {error && (
                  <div style={{
                    background: 'rgba(244, 63, 94, 0.1)',
                    border: '2px solid rgba(244, 63, 94, 0.3)',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: '2rem'
                  }}>
                    <h4 style={{ color: '#f43f5e', marginBottom: '0.5rem', fontWeight: '600' }}>
                      Error
                    </h4>
                    <p style={{ color: '#cbd5e1', marginBottom: '1rem' }}>
                      {error}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                      Check browser console (F12) for detailed logs.
                    </p>
                  </div>
                )}

                <button 
                  className="execute-btn"
                  onClick={() => executeStep(3)}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader size={20} className="pulse" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play size={20} fill="white" />
                      Execute Interview Guide Generation
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 className="section-title">Interview Guide</h2>
                  <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                    For {jobData.title}
                  </p>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#06b6d4' }}>
                    Interview Stages
                  </h3>
                  <div className="grid-2">
                    {interviewGuide.stages?.map((stage, idx) => (
                      <div key={idx} className="result-card">
                        <h4 style={{ fontWeight: '700', marginBottom: '0.75rem', fontSize: '1.2rem', fontFamily: "'Syne', sans-serif" }}>
                          {stage.name}
                        </h4>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                          ⏱ Duration: {stage.duration}
                        </p>
                        <p style={{ color: '#cbd5e1', lineHeight: '1.6' }}>{stage.focus}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#06b6d4' }}>
                    Technical Questions by Skill
                  </h3>
                  {interviewGuide.technicalQuestions?.map((tq, idx) => (
                    <div key={idx} style={{ marginBottom: '2rem' }}>
                      <h4 style={{
                        fontWeight: '700',
                        marginBottom: '1rem',
                        fontSize: '1.15rem',
                        color: '#3b82f6',
                        fontFamily: "'Syne', sans-serif"
                      }}>
                        {tq.skill}
                      </h4>
                      <div className="result-card" style={{
                        background: 'rgba(59, 130, 246, 0.03)',
                        borderColor: 'rgba(59, 130, 246, 0.15)'
                      }}>
                        <ol style={{ paddingLeft: '1.5rem', color: '#cbd5e1', lineHeight: '1.8' }}>
                          {tq.questions?.map((q, qIdx) => (
                            <li key={qIdx} style={{ marginBottom: '0.75rem', fontSize: '1.05rem' }}>{q}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#06b6d4' }}>
                    Behavioral Questions
                  </h3>
                  <div className="result-card">
                    <ol style={{ paddingLeft: '1.5rem', color: '#cbd5e1', lineHeight: '1.8' }}>
                      {interviewGuide.behavioralQuestions?.map((q, idx) => (
                        <li key={idx} style={{ marginBottom: '1rem', fontSize: '1.05rem' }}>{q}</li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#f43f5e' }}>
                    Red Flags to Watch For
                  </h3>
                  <div className="result-card" style={{
                    background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.05) 0%, rgba(225, 29, 72, 0.05) 100%)',
                    borderColor: 'rgba(244, 63, 94, 0.2)'
                  }}>
                    <ul style={{ listStyle: 'none', padding: 0 }}>
                      {interviewGuide.redFlags?.map((flag, idx) => (
                        <li key={idx} style={{
                          padding: '1rem',
                          marginBottom: '0.75rem',
                          background: 'rgba(244, 63, 94, 0.05)',
                          borderLeft: '4px solid #f43f5e',
                          borderRadius: '8px',
                          color: '#e2e8f0',
                          fontSize: '1.05rem'
                        }}>
                          ⚠ {flag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="result-card" style={{
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(5, 150, 105, 0.05) 100%)',
                  borderColor: 'rgba(16, 185, 129, 0.2)',
                  marginBottom: '3rem'
                }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem', color: '#10b981' }}>
                    Interview Panel Recommendations
                  </h3>
                  <p style={{ color: '#cbd5e1', lineHeight: '1.7', fontSize: '1.05rem' }}>
                    {interviewGuide.panelRecommendations}
                  </p>
                </div>

                <button 
                  className="execute-btn"
                  onClick={() => setCurrentStep(4)}
                >
                  Continue to Scorecard
                  <ArrowRight size={20} />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 4: Scorecard */}
        {currentStep === 4 && skillsAnalysis && (
          <div className="fade-up">
            {!scorecard ? (
              <div className="form-card">
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 className="section-title">Step 4: Interview Scorecard</h2>
                  <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                    Create a structured evaluation framework with weighted criteria
                  </p>
                </div>

                <div style={{
                  background: 'rgba(6, 182, 212, 0.05)',
                  border: '2px dashed rgba(6, 182, 212, 0.3)',
                  borderRadius: '16px',
                  padding: '2.5rem',
                  textAlign: 'center',
                  marginBottom: '2rem'
                }}>
                  <Sparkles size={48} style={{ color: '#06b6d4', marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '0.75rem', fontWeight: '600' }}>
                    Ready to Generate Scorecard
                  </h3>
                  <p style={{ color: '#64748b', marginBottom: '0.5rem' }}>
                    AI will create:
                  </p>
                  <ul style={{ listStyle: 'none', padding: 0, color: '#94a3b8', fontSize: '0.95rem' }}>
                    <li>✓ Weighted evaluation criteria</li>
                    <li>✓ 1-5 rating scale with descriptors</li>
                    <li>✓ Evidence-based assessment prompts</li>
                    <li>✓ Recommendation thresholds</li>
                  </ul>
                </div>

                {error && (
                  <div style={{
                    background: 'rgba(244, 63, 94, 0.1)',
                    border: '2px solid rgba(244, 63, 94, 0.3)',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    marginBottom: '2rem'
                  }}>
                    <h4 style={{ color: '#f43f5e', marginBottom: '0.5rem', fontWeight: '600' }}>
                      Error
                    </h4>
                    <p style={{ color: '#cbd5e1', marginBottom: '1rem' }}>
                      {error}
                    </p>
                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                      Check browser console (F12) for detailed logs. Try clicking the button again.
                    </p>
                  </div>
                )}

                <button 
                  className="execute-btn"
                  onClick={() => executeStep(4)}
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Loader size={20} className="pulse" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Play size={20} fill="white" />
                      Execute Scorecard Generation
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: '2.5rem' }}>
                  <h2 className="section-title">Interview Scorecard</h2>
                  <p style={{ color: '#64748b', fontSize: '1.05rem' }}>
                    For {jobData.title}
                  </p>
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#06b6d4' }}>
                    Evaluation Criteria
                  </h3>
                  {scorecard.criteria?.map((criterion, idx) => (
                    <div key={idx} className="result-card" style={{ marginBottom: '1.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h4 style={{
                          fontSize: '1.3rem',
                          fontWeight: '700',
                          fontFamily: "'Syne', sans-serif"
                        }}>
                          {criterion.name}
                        </h4>
                        <span className="badge badge-cyan" style={{ fontSize: '0.9rem' }}>
                          Weight: {criterion.weight}%
                        </span>
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <p style={{ fontWeight: '700', marginBottom: '1rem', color: '#64748b', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                          Rating Scale
                        </p>
                        {Object.entries(criterion.ratingGuide || {}).map(([score, desc]) => (
                          <div key={score} style={{
                            padding: '0.85rem 1rem',
                            marginBottom: '0.5rem',
                            background: 'rgba(6, 182, 212, 0.03)',
                            border: '1px solid rgba(6, 182, 212, 0.1)',
                            borderRadius: '10px',
                            display: 'flex',
                            gap: '1rem',
                            alignItems: 'start'
                          }}>
                            <span style={{
                              fontWeight: '800',
                              color: '#06b6d4',
                              minWidth: '2rem',
                              fontFamily: "'Syne', sans-serif",
                              fontSize: '1.1rem'
                            }}>
                              {score}
                            </span>
                            <span style={{ color: '#cbd5e1', fontSize: '1.05rem', lineHeight: '1.6' }}>{desc}</span>
                          </div>
                        ))}
                      </div>

                      <div>
                        <p style={{ fontWeight: '700', marginBottom: '1rem', color: '#64748b', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                          Evidence to Look For
                        </p>
                        <ul style={{ paddingLeft: '1.5rem', color: '#cbd5e1', lineHeight: '1.7' }}>
                          {criterion.evidencePrompts?.map((prompt, pIdx) => (
                            <li key={pIdx} style={{ marginBottom: '0.5rem', fontSize: '1.05rem' }}>{prompt}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ marginBottom: '2.5rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: '700', marginBottom: '1.25rem', color: '#06b6d4' }}>
                    Recommendation Thresholds
                  </h3>
                  <div className="grid-2">
                    {Object.entries(scorecard.recommendationThresholds || {}).map(([level, range]) => {
                      const colors = {
                        strongHire: { bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.3)', text: '#10b981' },
                        hire: { bg: 'rgba(6, 182, 212, 0.1)', border: 'rgba(6, 182, 212, 0.3)', text: '#06b6d4' },
                        maybe: { bg: 'rgba(251, 191, 36, 0.1)', border: 'rgba(251, 191, 36, 0.3)', text: '#fbbf24' },
                        noHire: { bg: 'rgba(244, 63, 94, 0.1)', border: 'rgba(244, 63, 94, 0.3)', text: '#f43f5e' }
                      };
                      const color = colors[level] || colors.maybe;
                      
                      return (
                        <div key={level} className="result-card" style={{
                          background: color.bg,
                          borderColor: color.border
                        }}>
                          <h4 style={{
                            fontWeight: '700',
                            marginBottom: '0.75rem',
                            color: color.text,
                            textTransform: 'capitalize',
                            fontSize: '1.2rem',
                            fontFamily: "'Syne', sans-serif"
                          }}>
                            {level.replace(/([A-Z])/g, ' $1').trim()}
                          </h4>
                          <p style={{ color: '#cbd5e1', fontFamily: "'Fira Code', monospace", fontSize: '1.05rem' }}>
                            {range}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="result-card" style={{
                  background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.05) 0%, rgba(245, 158, 11, 0.05) 100%)',
                  borderColor: 'rgba(251, 191, 36, 0.2)'
                }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1rem', color: '#fbbf24' }}>
                    Calibration Notes
                  </h3>
                  <p style={{ color: '#cbd5e1', lineHeight: '1.7', fontSize: '1.05rem' }}>
                    {scorecard.calibrationNotes}
                  </p>
                </div>

                <div style={{
                  marginTop: '3rem',
                  padding: '2rem',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.1) 100%)',
                  border: '2px solid rgba(16, 185, 129, 0.3)',
                  borderRadius: '16px',
                  textAlign: 'center'
                }}>
                  <Check size={48} style={{ color: '#10b981', marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '700', color: '#10b981', marginBottom: '0.5rem' }}>
                    Complete!
                  </h3>
                  <p style={{ color: '#64748b', fontSize: '1.05rem', marginBottom: '2rem' }}>
                    Your recruitment intelligence package is ready
                  </p>
                  
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button className="execute-btn" onClick={exportToPDF} disabled={loading}>
                      {loading ? (
                        <>
                          <Loader size={20} className="pulse" />
                          Generating PDF...
                        </>
                      ) : (
                        <>
                          <FileText size={20} />
                          Export to PDF
                        </>
                      )}
                    </button>
                    <button className="secondary-btn" onClick={shareViaEmail} style={{ padding: '1.25rem 2.5rem' }}>
                      <Sparkles size={20} />
                      Share via Email
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
        </>
      )}

      {/* Footer */}
      <div style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        padding: '2rem',
        textAlign: 'center',
        color: '#475569',
        fontSize: '0.9rem'
      }}>
        <p>Powered by Claude Sonnet 4 • Chicago Recruiting Forum Intelligence Platform</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.85rem' }}>
          Data persists across sessions • {positions.length} position{positions.length !== 1 ? 's' : ''} saved
        </p>
      </div>
    </div>
  );
};

export default RecruitmentAutomation;
