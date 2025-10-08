const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;
const navToggle = document.querySelector('.nav__toggle');
const navLinks = document.querySelector('.nav__links');
const themeToggle = document.querySelector('.theme-toggle');
const analyzerDialog = document.querySelector('[data-analyzer]');
const analyzerTriggers = document.querySelectorAll('[data-open-analyzer]');
const analyzerForm = analyzerDialog ? analyzerDialog.querySelector('[data-analyzer-form]') : null;
const analyzerResult = analyzerDialog ? analyzerDialog.querySelector('[data-analyzer-result]') : null;
const closeButtons = document.querySelectorAll('[data-close-dialog]');
const screeningForm = document.querySelector('[data-screening-form]');
const screeningSuccess = screeningForm ? screeningForm.querySelector('[data-form-success]') : null;
const screeningError = screeningForm ? screeningForm.querySelector('[data-form-error]') : null;
const imageUploadForms = document.querySelectorAll('[data-image-upload-form]');
const sampleImageBtn = document.querySelector('[data-sample-image]');
const severeSwitch = document.querySelector('[data-filter-severe]');
const sortSelect = document.querySelector('[data-sort-screenings]');
const tableRows = document.querySelectorAll('.table__row');

const STORAGE_KEY = 'retinex-theme';

const setTheme = (theme) => {
  root.setAttribute('data-theme', theme);
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', theme === 'dark');
  }
  window.localStorage.setItem(STORAGE_KEY, theme);
};

const initTheme = () => {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved) {
    setTheme(saved);
    return;
  }
  setTheme(prefersDark.matches ? 'dark' : 'light');
};

prefersDark.addEventListener('change', (event) => {
  if (!window.localStorage.getItem(STORAGE_KEY)) {
    setTheme(event.matches ? 'dark' : 'light');
  }
});

initTheme();

document.querySelectorAll('[data-year]').forEach((node) => {
  node.textContent = new Date().getFullYear();
});

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const current = navLinks.getAttribute('data-open') === 'true';
    navLinks.setAttribute('data-open', !current);
    navToggle.setAttribute('aria-expanded', String(!current));
  });
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  });
}

const openDialog = () => analyzerDialog?.showModal?.();
const closeDialog = () => analyzerDialog?.close?.();

analyzerTriggers.forEach((trigger) => trigger.addEventListener('click', openDialog));
closeButtons.forEach((btn) => btn.addEventListener('click', closeDialog));

if (analyzerForm && analyzerResult) {
  analyzerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    analyzerResult.hidden = true;
    analyzerResult.textContent = '';

    const formData = new FormData(analyzerForm);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error('Unable to analyse metrics right now.');
      }
      const { data } = await response.json();
      analyzerResult.hidden = false;
      analyzerResult.innerHTML = `
        <h3>${data.stage}</h3>
        <p><strong>Score:</strong> ${data.score}</p>
        <p>${data.guidance}</p>
        <p><strong>Follow-up:</strong> ${data.followUp}</p>
        <h4>Diet focus</h4>
        <ul>${data.diet.focus.map((item) => `<li>${item}</li>`).join('')}</ul>
        <h4>Limit / avoid</h4>
        <ul>${data.diet.limit.map((item) => `<li>${item}</li>`).join('')}</ul>
      `;
    } catch (error) {
      analyzerResult.hidden = false;
      analyzerResult.textContent = error.message;
    }
  });
}

if (screeningForm && screeningSuccess && screeningError) {
  screeningForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    screeningSuccess.hidden = true;
    screeningError.hidden = true;

    const formData = new FormData(screeningForm);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/api/screenings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error('Unable to save screening right now.');
      }
      const { data } = await response.json();
      screeningSuccess.hidden = false;
      screeningSuccess.textContent = `Saved! Your stage is ${data.analysis.stage} with a score of ${data.analysis.score}.`;
      screeningForm.reset();
    } catch (error) {
      screeningError.hidden = false;
      screeningError.textContent = error.message;
    }
  });
}

// Image Upload Handlers
imageUploadForms.forEach(form => {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const fileInput = form.querySelector('input[type="file"]');
    const progressDiv = form.querySelector('[data-upload-progress]');
    const resultDiv = form.querySelector('[data-upload-result]');
    const errorDiv = form.querySelector('[data-upload-error]');
    
    if (!fileInput.files[0]) {
      showError(errorDiv, 'Please select an image file');
      return;
    }
    
    const formData = new FormData();
    formData.append('image', fileInput.files[0]);
    
    try {
      showProgress(progressDiv, 'Uploading and analyzing image...');
      hideElement(resultDiv);
      hideElement(errorDiv);
      
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        body: formData
      });
      
      if (response.ok) {
        const result = await response.json();
        hideElement(progressDiv);
        showImageResult(resultDiv, result.data || result);
        form.reset();
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to analyze image');
      }
    } catch (error) {
      console.error('Error analyzing image:', error);
      hideElement(progressDiv);
      showError(errorDiv, error.message || 'Failed to analyze image. Please try again.');
    }
  });
});

// Sample Image Handler
if (sampleImageBtn) {
  sampleImageBtn.addEventListener('click', async () => {
    const progressDiv = document.querySelector('[data-upload-progress]');
    const resultDiv = document.querySelector('[data-upload-result]');
    const errorDiv = document.querySelector('[data-upload-error]');
    
    try {
      showProgress(progressDiv, 'Analyzing sample image...');
      hideElement(resultDiv);
      hideElement(errorDiv);
      
      const response = await fetch('/api/sample-image', {
        method: 'POST'
      });
      
      if (response.ok) {
        const result = await response.json();
        hideElement(progressDiv);
        showImageResult(resultDiv, result.data || result);
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to analyze sample image');
      }
    } catch (error) {
      console.error('Error analyzing sample image:', error);
      hideElement(progressDiv);
      showError(errorDiv, error.message || 'Failed to analyze sample image. Please try again.');
    }
  });
}

// Helper Functions for Image Upload
function showProgress(element, message) {
  if (element) {
    element.style.display = 'block';
    element.innerHTML = `
      <div class="d-flex align-items-center">
        <div class="spinner-border spinner-border-sm me-2" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        ${message}
      </div>
    `;
  }
}

function hideElement(element) {
  if (element) {
    element.style.display = 'none';
  }
}

function showError(element, message) {
  if (element) {
    element.style.display = 'block';
    element.innerHTML = `
      <div class="alert alert-danger">
        <i class="fas fa-exclamation-triangle me-2"></i>
        ${message}
      </div>
    `;
  }
}

function showImageResult(element, result) {
  if (element) {
    const drLevel = result.drLevel || result.imageAnalysis?.detectedLevel || 0;
    const stage = result.severity || result.stage || getDRStageName(drLevel);
    const confidencePercent = Math.round((result.confidence || result.imageAnalysis?.confidence || 0.85) * 100);
    const severityClass = getSeverityClass(drLevel);
    
    // Get detailed clinical information
    const clinicalInfo = getClinicalInfo(drLevel);
    const riskFactors = getRiskFactors(drLevel);
    const treatmentOptions = getTreatmentOptions(drLevel);
    const lifestyle = getLifestyleRecommendations(drLevel);
    
    element.style.display = 'block';
    element.innerHTML = `
      <div class="analysis-results">
        <div class="result-header">
          <h3><i class="fas fa-check-circle"></i> Analysis Complete</h3>
          <span class="confidence-badge">Confidence: ${confidencePercent}%</span>
        </div>
        
        <div class="diagnosis-summary">
          <div class="diagnosis-main">
            <h4>Diagnosis: <span class="stage-badge ${getRiskClass(drLevel)}">${stage}</span></h4>
            <p class="stage-description">${clinicalInfo.description}</p>
            <div class="risk-assessment">
              <strong>Risk Level:</strong> <span class="risk-${getRiskClass(drLevel)}">${clinicalInfo.riskLevel}</span>
            </div>
          </div>
        </div>

        <div class="clinical-metrics">
          <h4><i class="fas fa-chart-bar"></i> Clinical Findings</h4>
          <div class="metrics-grid">
            <div class="metric-item">
              <span class="metric-label">Microaneurysms:</span>
              <span class="metric-value">${result.metrics?.microaneurysms || 'Not detected'}</span>
              <small>Small bulges in blood vessels</small>
            </div>
            <div class="metric-item">
              <span class="metric-label">Hemorrhages:</span>
              <span class="metric-value">${result.metrics?.hemorrhages || 'None'}</span>
              <small>Bleeding from damaged vessels</small>
            </div>
            <div class="metric-item">
              <span class="metric-label">Hard Exudates:</span>
              <span class="metric-value">${result.metrics?.hardExudates || 'None detected'}</span>
              <small>Lipid deposits in retina</small>
            </div>
            <div class="metric-item">
              <span class="metric-label">Soft Exudates:</span>
              <span class="metric-value">${result.metrics?.softExudates || 'None detected'}</span>
              <small>Cotton wool spots</small>
            </div>
          </div>
        </div>

        <div class="detailed-sections">
          <div class="section-toggle">
            <button class="toggle-btn active" onclick="toggleSection('understanding')">
              <i class="fas fa-info-circle"></i> Understanding Your Results
            </button>
            <div class="section-content" id="understanding">
              <h5>What This Means:</h5>
              <p>${clinicalInfo.explanation}</p>
              <h5>Key Risk Factors to Monitor:</h5>
              <ul>
                ${riskFactors.map(factor => `<li>${factor}</li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="section-toggle">
            <button class="toggle-btn" onclick="toggleSection('treatment')">
              <i class="fas fa-procedures"></i> Treatment & Management
            </button>
            <div class="section-content" id="treatment" style="display: none;">
              <h5>Recommended Actions:</h5>
              <ul>
                ${treatmentOptions.map(option => `<li>${option}</li>`).join('')}
              </ul>
              <div class="follow-up-info">
                <strong><i class="fas fa-calendar"></i> Follow-up Schedule:</strong> ${result.followUp || clinicalInfo.followUp}
              </div>
            </div>
          </div>

          <div class="section-toggle">
            <button class="toggle-btn" onclick="toggleSection('lifestyle')">
              <i class="fas fa-heart"></i> Lifestyle & Prevention
            </button>
            <div class="section-content" id="lifestyle" style="display: none;">
              <div class="lifestyle-grid">
                <div class="lifestyle-column">
                  <h5><i class="fas fa-check-circle text-success"></i> Recommendations:</h5>
                  <ul>
                    ${lifestyle.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                  </ul>
                </div>
                <div class="lifestyle-column">
                  <h5><i class="fas fa-exclamation-triangle text-warning"></i> Important Precautions:</h5>
                  <ul>
                    ${lifestyle.precautions.map(prec => `<li>${prec}</li>`).join('')}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          ${result.dietPlan || result.diet ? `
          <div class="section-toggle">
            <button class="toggle-btn" onclick="toggleSection('diet')">
              <i class="fas fa-utensils"></i> Dietary Guidance
            </button>
            <div class="section-content" id="diet" style="display: none;">
              <div class="diet-grid">
                <div class="diet-column">
                  <h5><i class="fas fa-leaf text-success"></i> Recommended Foods:</h5>
                  <ul>
                    ${(result.dietPlan?.recommended || result.diet?.focus || []).map(food => 
                      `<li><i class="fas fa-check text-success"></i> ${food}</li>`
                    ).join('')}
                  </ul>
                </div>
                <div class="diet-column">
                  <h5><i class="fas fa-ban text-danger"></i> Foods to Limit/Avoid:</h5>
                  <ul>
                    ${(result.dietPlan?.avoid || result.diet?.limit || []).map(food => 
                      `<li><i class="fas fa-times text-danger"></i> ${food}</li>`
                    ).join('')}
                  </ul>
                </div>
              </div>
              <div class="diet-tip">
                <strong>💡 Key Tip:</strong> Maintaining HbA1c below 7% and blood pressure below 130/80 mmHg significantly reduces DR progression risk.
              </div>
            </div>
          </div>
          ` : ''}
        </div>

        <div class="action-alert ${drLevel >= 3 ? 'urgent' : 'info'}">
          ${drLevel >= 3 ? `
            <i class="fas fa-exclamation-triangle"></i>
            <strong>Urgent Action Required:</strong> Your results indicate ${stage}. Please schedule an appointment with a retinal specialist within the recommended timeframe.
          ` : `
            <i class="fas fa-info-circle"></i>
            <strong>Stay Healthy:</strong> Regular eye exams and good diabetes management are key to preventing vision loss.
          `}
        </div>
      </div>
      
      <style>
        .analysis-results { 
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; 
          max-width: 900px; 
          margin: 0 auto; 
          background: #fff;
          border-radius: 12px;
          padding: 2rem;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .result-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
          margin-bottom: 2rem;
          border-bottom: 2px solid #f1f3f4;
          padding-bottom: 1rem;
        }
        .result-header h3 { color: #2d5a27; margin: 0; }
        .confidence-badge { 
          background: #e3f2fd; 
          color: #1565c0; 
          padding: 0.5rem 1rem; 
          border-radius: 20px; 
          font-weight: 600; 
        }
        .diagnosis-summary { 
          background: #f8f9fa; 
          border-radius: 10px; 
          padding: 1.5rem; 
          margin-bottom: 2rem;
          border-left: 5px solid #28a745;
        }
        .stage-badge { 
          padding: 0.4rem 1rem; 
          border-radius: 25px; 
          font-weight: 600; 
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .stage-badge.low { background: #d4edda; color: #155724; }
        .stage-badge.moderate { background: #fff3cd; color: #856404; }
        .stage-badge.high { background: #f8d7da; color: #721c24; }
        .stage-description { margin: 1rem 0; font-size: 1.1rem; line-height: 1.6; }
        .risk-assessment { font-size: 1.1rem; }
        .risk-low { color: #28a745; font-weight: 600; }
        .risk-moderate { color: #ffc107; font-weight: 600; }
        .risk-high { color: #dc3545; font-weight: 600; }
        .clinical-metrics { margin: 2rem 0; }
        .clinical-metrics h4 { color: #495057; margin-bottom: 1rem; }
        .metrics-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
          gap: 1rem; 
        }
        .metric-item { 
          background: #ffffff; 
          border: 2px solid #e9ecef; 
          border-radius: 8px; 
          padding: 1rem; 
          text-align: center;
        }
        .metric-label { display: block; font-weight: 600; color: #6c757d; margin-bottom: 0.5rem; }
        .metric-value { 
          display: block; 
          font-size: 1.5rem; 
          font-weight: 700; 
          color: #2d5a27; 
          margin-bottom: 0.25rem; 
        }
        .metric-item small { color: #6c757d; font-size: 0.85rem; }
        .detailed-sections { margin: 2rem 0; }
        .section-toggle { border: 1px solid #dee2e6; border-radius: 8px; margin-bottom: 1rem; }
        .toggle-btn { 
          width: 100%; 
          background: #f8f9fa; 
          border: none; 
          padding: 1rem; 
          text-align: left; 
          font-weight: 600; 
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.3s ease;
        }
        .toggle-btn:hover, .toggle-btn.active { background: #e9ecef; }
        .toggle-btn i { margin-right: 0.5rem; color: #007bff; }
        .section-content { 
          padding: 1.5rem; 
          border-top: 1px solid #dee2e6;
          background: #ffffff;
        }
        .section-content h5 { color: #495057; margin: 1rem 0 0.5rem; }
        .section-content ul { margin: 0.5rem 0; padding-left: 1.5rem; }
        .section-content li { margin: 0.5rem 0; line-height: 1.5; }
        .follow-up-info { 
          background: #fff3cd; 
          padding: 1rem; 
          border-radius: 6px; 
          margin-top: 1rem;
          border-left: 4px solid #ffc107;
        }
        .lifestyle-grid, .diet-grid { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 2rem; 
          margin-top: 1rem;
        }
        @media (max-width: 768px) {
          .lifestyle-grid, .diet-grid { grid-template-columns: 1fr; }
        }
        .diet-tip { 
          background: #e7f3ff; 
          padding: 1rem; 
          border-radius: 6px; 
          margin-top: 1rem;
          border-left: 4px solid #007bff;
        }
        .action-alert { 
          padding: 1.5rem; 
          border-radius: 8px; 
          margin-top: 2rem;
          font-weight: 600;
        }
        .action-alert.urgent { 
          background: #f8d7da; 
          color: #721c24; 
          border: 2px solid #f5c6cb;
        }
        .action-alert.info { 
          background: #d1ecf1; 
          color: #0c5460; 
          border: 2px solid #bee5eb;
        }
        .text-success { color: #28a745 !important; }
        .text-danger { color: #dc3545 !important; }
        .text-warning { color: #ffc107 !important; }
      </style>
    `;
  }
}

function getSeverityClass(drLevel) {
  switch(drLevel) {
    case 0: return 'bg-success';
    case 1: return 'bg-warning';
    case 2: return 'bg-warning';
    case 3: return 'bg-danger';
    case 4: return 'bg-danger';
    default: return 'bg-secondary';
  }
}

function getDRStageName(level) {
  const stages = {
    0: 'No DR',
    1: 'Mild NPDR',
    2: 'Moderate NPDR',
    3: 'Severe NPDR',
    4: 'Proliferative DR'
  };
  return stages[level] || 'Unknown';
}

function getRiskClass(level) {
  if (level <= 1) return 'low';
  if (level <= 2) return 'moderate';
  return 'high';
}

function getClinicalInfo(drLevel) {
  const clinicalData = {
    0: {
      description: 'No signs of diabetic retinopathy detected in your retinal images.',
      explanation: 'Your retina appears healthy with no visible damage from diabetes. This is excellent news! However, diabetes can still affect your eyes over time, so regular monitoring remains important.',
      riskLevel: 'Low Risk',
      riskDescription: 'Continue current diabetes management and annual eye screenings.',
      followUp: 'Annual comprehensive eye examination recommended'
    },
    1: {
      description: 'Mild non-proliferative diabetic retinopathy (NPDR) detected.',
      explanation: 'Small areas of swelling in blood vessels of your retina (microaneurysms) are present. This is the earliest stage of diabetic retinopathy. While vision is typically not affected at this stage, it indicates that diabetes is beginning to affect your retinal blood vessels.',
      riskLevel: 'Low to Moderate Risk',
      riskDescription: 'Early changes detected. Good diabetes control can prevent progression.',
      followUp: 'Eye examination every 12 months, or sooner if diabetes control worsens'
    },
    2: {
      description: 'Moderate non-proliferative diabetic retinopathy (NPDR) identified.',
      explanation: 'Blood vessels in your retina are becoming more damaged and blocked. You may see small hemorrhages (bleeding) and hard exudates (fatty deposits). Vision may still be normal, but the risk of progression is higher.',
      riskLevel: 'Moderate Risk',
      riskDescription: 'Progressive retinal changes. Closer monitoring and optimal diabetes control essential.',
      followUp: 'Eye examination every 6-12 months with possible specialist referral'
    },
    3: {
      description: 'Severe non-proliferative diabetic retinopathy (NPDR) detected.',
      explanation: 'Significant blood vessel damage with widespread bleeding and blocked blood flow in your retina. Many blood vessels are damaged, and your retina is sending signals to grow new blood vessels. This stage requires prompt attention.',
      riskLevel: 'High Risk',
      riskDescription: 'Advanced retinal damage. High risk of progression to vision-threatening stage.',
      followUp: 'Urgent ophthalmology referral within 2-4 weeks'
    },
    4: {
      description: 'Proliferative diabetic retinopathy (PDR) - the most advanced stage.',
      explanation: 'New, abnormal blood vessels are growing in your retina (neovascularization). These vessels are fragile and can bleed into the eye, causing severe vision problems. This stage can lead to retinal detachment and blindness if left untreated.',
      riskLevel: 'Very High Risk',
      riskDescription: 'Vision-threatening diabetic retinopathy requiring immediate treatment.',
      followUp: 'Emergency retinal specialist consultation within 1-2 weeks'
    }
  };
  return clinicalData[drLevel] || clinicalData[0];
}

function getRiskFactors(drLevel) {
  const baseFactors = [
    'Blood glucose levels (HbA1c > 7% increases risk)',
    'Blood pressure (target < 130/80 mmHg)',
    'Duration of diabetes (longer duration = higher risk)',
    'Cholesterol levels and lipid management',
    'Kidney function (diabetic nephropathy)',
    'Pregnancy (can accelerate retinopathy progression)'
  ];
  
  const additionalFactors = {
    2: ['Family history of diabetic retinopathy', 'Smoking status'],
    3: ['Recent rapid improvement in blood glucose', 'Cardiovascular disease'],
    4: ['Previous eye trauma or surgery', 'Use of blood thinning medications']
  };
  
  return drLevel >= 2 ? [...baseFactors, ...(additionalFactors[drLevel] || [])] : baseFactors.slice(0, 4);
}

function getTreatmentOptions(drLevel) {
  const treatments = {
    0: [
      'Continue regular diabetes management with your healthcare team',
      'Maintain target HbA1c < 7% (or as advised by your doctor)',
      'Keep blood pressure < 130/80 mmHg',
      'Annual comprehensive dilated eye examinations'
    ],
    1: [
      'Optimize blood glucose control (consider continuous glucose monitoring)',
      'Blood pressure management with ACE inhibitors or ARBs if needed',
      'Lipid management - consider statin therapy',
      'Annual eye exams with possible photography documentation'
    ],
    2: [
      'Intensive diabetes management with endocrinology consultation',
      'Consider retinal specialist evaluation',
      'OCT (Optical Coherence Tomography) monitoring for macular edema',
      'Possible fluorescein angiography to assess blood flow'
    ],
    3: [
      'Urgent retinal specialist consultation required',
      'Panretinal photocoagulation (laser treatment) may be recommended',
      'Anti-VEGF injections if macular edema present',
      'Close monitoring every 2-4 months'
    ],
    4: [
      'Emergency retinal specialist treatment required',
      'Panretinal photocoagulation (extensive laser treatment)',
      'Anti-VEGF injections for neovascularization',
      'Possible vitrectomy surgery if severe bleeding or retinal detachment',
      'Monthly monitoring and treatment adjustments'
    ]
  };
  return treatments[drLevel] || treatments[0];
}

function getLifestyleRecommendations(drLevel) {
  const baseRecommendations = [
    'Monitor blood glucose levels regularly (target: 80-130 mg/dL before meals)',
    'Follow prescribed medication regimen consistently',
    'Maintain a healthy weight (BMI 18.5-24.9)',
    'Exercise regularly (150 minutes moderate activity per week)',
    'Quit smoking if applicable - smoking worsens retinopathy',
    'Limit alcohol consumption (max 1 drink/day for women, 2 for men)'
  ];
  
  const basePrecautions = [
    'Avoid sudden, dramatic changes in blood glucose levels',
    'Do not skip meals or medications',
    'Limit high-glycemic foods and refined sugars',
    'Monitor for new vision symptoms (flashing lights, floaters, vision loss)'
  ];
  
  const advancedRecommendations = [
    'Use continuous glucose monitoring if recommended',
    'Consider working with a certified diabetes educator',
    'Join diabetic retinopathy support groups',
    'Keep emergency contact information for your eye care team'
  ];
  
  const advancedPrecautions = [
    'Avoid heavy lifting or strenuous exercise without medical clearance',
    'Be cautious with blood thinning medications',
    'Report any sudden vision changes immediately',
    'Avoid activities that could cause eye trauma'
  ];
  
  return {
    recommendations: drLevel >= 2 ? [...baseRecommendations, ...advancedRecommendations] : baseRecommendations,
    precautions: drLevel >= 2 ? [...basePrecautions, ...advancedPrecautions] : basePrecautions
  };
}

// Toggle function for expandable sections
window.toggleSection = function(sectionId) {
  const content = document.getElementById(sectionId);
  const button = content.previousElementSibling;
  
  if (content.style.display === 'none') {
    content.style.display = 'block';
    button.classList.add('active');
  } else {
    content.style.display = 'none';
    button.classList.remove('active');
  }
};

const filterRows = () => {
  const severeOnly = severeSwitch?.checked;
  const sortBy = sortSelect?.value;
  const rows = Array.from(tableRows);

  rows.forEach((row) => {
    if (!severeOnly) {
      row.removeAttribute('hidden');
      return;
    }
    const stage = row.dataset.stage;
    const isSevere = stage === 'Severe NPDR' || stage === 'Proliferative DR';
    row.toggleAttribute('hidden', !isSevere);
  });

  if (sortBy && sortBy !== 'latest') {
    const parent = rows[0]?.parentElement;
    if (!parent) return;
    const comparator = {
      stage: (a, b) => (b.dataset.stage ?? '').localeCompare(a.dataset.stage ?? ''),
      score: (a, b) => Number(b.dataset.score) - Number(a.dataset.score),
    }[sortBy];
    if (comparator) {
      rows
        .filter((row) => !row.hasAttribute('hidden'))
        .sort(comparator)
        .forEach((row) => parent.appendChild(row));
    }
  }
};

severeSwitch?.addEventListener('change', filterRows);
sortSelect?.addEventListener('change', filterRows);

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.dataset.animateComplete = 'true';
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll('[data-animate]').forEach((node) => observer.observe(node));
