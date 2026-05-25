/**
 * MLOps Dashboard & Orchestration Logic
 * Provides real-time metrics, interactive state simulations, SVG plotting, A/B Traffic calculations.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Setup global event log system
  initGlobalLogs();
  
  // Identify active page and initialize page-specific modules
  const currentPath = window.location.pathname;
  const pageName = currentPath.split('/').pop() || 'index.html';
  
  // Highlight active sidebar navigation
  const navLinks = document.querySelectorAll('.nav-links .nav-item');
  navLinks.forEach(item => {
    const link = item.querySelector('a').getAttribute('href');
    if (pageName === link || (pageName === '' && link === 'index.html')) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  // Initialize modules based on page
  if (pageName === 'index.html' || pageName === '') {
    initDashboardPage();
  } else if (pageName === 'pipeline.html') {
    initPipelinePage();
  } else if (pageName === 'monitoring.html') {
    initMonitoringPage();
  } else if (pageName === 'models.html') {
    initModelsPage();
  }
});

/* ==========================================================================
   Global Terminal & Log System
   ========================================================================== */
const mockLogPool = [
  { level: 'info', msg: 'Data ingestion worker successfully verified 4,000 baseline rows.' },
  { level: 'info', msg: 'GPU device cuda:0 initialized. Model training cache validated.' },
  { level: 'success', msg: 'Training checkpoint saved. Validation Accuracy: 98.42%.' },
  { level: 'info', msg: 'Request payload received from production gateway (ip: 10.233.12.190).' },
  { level: 'warn', msg: 'Latency threshold near peak: V1 inference pipeline took 32ms.' },
  { level: 'info', msg: 'Shadow deployment v2.0.0-Beta evaluated on 500 test requests.' },
  { level: 'success', msg: 'Hyperparameter sweep complete. Optimal alpha selected: 0.0034.' },
  { level: 'info', msg: 'Prometheus metric registry successfully scraped. Health status: OK.' },
  { level: 'warn', msg: 'Feature skew observed on column "account_age". Current score: 0.38.' },
  { level: 'error', msg: 'Anomaly detection triggers: drift index exceeded threshold on feature "transaction_amount".' }
];

function initGlobalLogs() {
  const sidebarGPU = document.getElementById('sidebar-gpu');
  const sidebarMem = document.getElementById('sidebar-mem');
  
  // Simulated real-time metrics update in sidebar
  setInterval(() => {
    if (sidebarGPU && sidebarMem) {
      const gpuVal = Math.floor(Math.random() * 20) + 40; // 40% - 60%
      const memVal = (Math.random() * 2 + 10.4).toFixed(1); // 10.4GB - 12.4GB
      
      sidebarGPU.textContent = `${gpuVal}%`;
      sidebarMem.textContent = `${memVal} GB`;
      
      // Update top header CPU/Memory if present (index.html)
      const topCpu = document.getElementById('top-cpu');
      const topGpu = document.getElementById('top-gpu');
      const topMem = document.getElementById('top-mem');
      
      if (topCpu) topCpu.textContent = `${Math.floor(Math.random() * 15) + 30}%`;
      if (topGpu) topGpu.textContent = `${gpuVal}%`;
      if (topMem) topMem.textContent = `${((parseFloat(memVal) / 16) * 100).toFixed(0)}%`;
    }
  }, 2000);
}

// Append log to terminal elements
function appendLog(elementId, level, message) {
  const terminal = document.getElementById(elementId);
  if (!terminal) return;
  
  const line = document.createElement('div');
  line.className = 'terminal-line';
  
  const now = new Date();
  const timeStr = now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');
  
  let levelClass = 'level-info';
  if (level === 'success') levelClass = 'level-success';
  if (level === 'warn') levelClass = 'level-warn';
  if (level === 'error') levelClass = 'level-error';
  
  line.innerHTML = `<span class="timestamp">[${timeStr}]</span> <span class="${levelClass}">[${level.toUpperCase()}]</span> ${message}`;
  
  terminal.appendChild(line);
  terminal.scrollTop = terminal.scrollHeight;
}

/* ==========================================================================
   Toast Notification System
   ========================================================================== */
function showToast(message, type = 'primary') {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let icon = `
    <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
    </svg>
  `;
  if (type === 'success') {
    icon = `
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
      </svg>
    `;
  } else if (type === 'warn') {
    icon = `
      <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
      </svg>
    `;
  }
  
  toast.innerHTML = `${icon} <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'none';
    toast.offsetHeight; // Trigger reflow
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-20px)';
    toast.style.transition = 'all 0.5s ease-out';
    setTimeout(() => toast.remove(), 500);
  }, 3500);
}

/* ==========================================================================
   PAGE: index.html (Home Dashboard)
   ========================================================================== */
function initDashboardPage() {
  const terminalId = 'home-terminal';
  
  // Seed initial logs
  for (let i = 0; i < 6; i++) {
    const item = mockLogPool[Math.floor(Math.random() * mockLogPool.length)];
    appendLog(terminalId, item.level, item.msg);
  }
  
  // Append new logs periodically
  setInterval(() => {
    const item = mockLogPool[Math.floor(Math.random() * mockLogPool.length)];
    appendLog(terminalId, item.level, item.msg);
  }, 4000);
  
  // Live update metric panels slightly
  setInterval(() => {
    const activeRequests = document.getElementById('stat-requests');
    if (activeRequests) {
      const current = parseInt(activeRequests.textContent.replace(',', ''));
      const next = current + Math.floor(Math.random() * 11) - 5; // fluctuation
      activeRequests.textContent = next.toLocaleString();
    }
    
    const accuracy = document.getElementById('stat-accuracy');
    if (accuracy) {
      const base = parseFloat(accuracy.textContent);
      const next = (base + (Math.random() * 0.04 - 0.02)).toFixed(2);
      accuracy.textContent = `${next}%`;
    }
  }, 3000);
}

/* ==========================================================================
   PAGE: pipeline.html (DAG Pipeline Orchestrator)
   ========================================================================== */
function initPipelinePage() {
  const terminalId = 'pipeline-terminal';
  const nodes = [
    { id: 'node-ingest', name: 'Data Ingestion', logs: ['Fetching batch files from S3 bucket...', 'Validated schema registry.', 'Inference baseline verified.'] },
    { id: 'node-preprocess', name: 'Preprocessing', logs: ['Normalizing numerical feature vectors...', 'Resolving null parameters with mean value.', 'Dataset partitioning split complete: Train=80% Test=20%'] },
    { id: 'node-train', name: 'Model Training', logs: ['Caching GPU memory allocations.', 'Gradient descend initialized: batch_size=128.', 'Epoch 50/100 complete. Loss: 0.124', 'Epoch 100/100 complete. Loss: 0.038'] },
    { id: 'node-eval', name: 'Evaluation', logs: ['Calculating accuracy metrics against test partition...', 'Model F1-Score: 0.978, AUC-ROC: 0.985.', 'Model passed deployment gate quality limits.'] },
    { id: 'node-registry', name: 'Model Registry', logs: ['Serializing PyTorch artifacts into ONNX format.', 'Pushing signature model.onnx to MLflow store.', 'Registered artifact as version V2.0.0-Beta (Production Shadow).'] },
    { id: 'node-deploy', name: 'Shadow Deploy', logs: ['Provisioning shadows pods via Kubernetes operator.', 'Mapping 10% shadow testing traffic rules.', 'Shadow deployment complete. Checking operational readiness: OK'] }
  ];
  
  let currentActiveIndex = -1;
  let pipelineRunning = false;
  let pipelineTimer = null;
  
  const startBtn = document.getElementById('btn-run-pipeline');
  const resetBtn = document.getElementById('btn-reset-pipeline');
  
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      if (pipelineRunning) return;
      runPipeline();
    });
  }
  
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetPipeline();
    });
  }

  function resetPipeline() {
    clearTimeout(pipelineTimer);
    pipelineRunning = false;
    currentActiveIndex = -1;
    
    // Reset buttons
    startBtn.removeAttribute('disabled');
    startBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <polygon points="5 3 19 12 5 21 5 3"></polygon>
      </svg> Run Pipeline
    `;
    
    // Reset all nodes
    nodes.forEach(node => {
      const nodeEl = document.getElementById(node.id);
      if (nodeEl) {
        nodeEl.className = 'pipeline-node status-pending';
        const statusEl = nodeEl.querySelector('.node-status');
        if (statusEl) statusEl.textContent = 'Pending';
      }
    });
    
    // Reset all connector lines
    const lines = document.querySelectorAll('.connector-line');
    lines.forEach(line => {
      line.classList.remove('active', 'success');
    });
    
    const terminal = document.getElementById(terminalId);
    if (terminal) terminal.innerHTML = '';
    appendLog(terminalId, 'info', 'Pipeline orchestration system reset. Ready for deployment execution.');
  }

  function runPipeline() {
    pipelineRunning = true;
    startBtn.setAttribute('disabled', 'true');
    startBtn.innerHTML = `
      <svg class="spinning" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="animation: spin 1s linear infinite;">
        <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path>
      </svg> Executing...
    `;
    
    appendLog(terminalId, 'info', 'Initializing pipeline run ID #run-3049b1a...');
    executeStep(0);
  }

  function executeStep(index) {
    if (index >= nodes.length) {
      pipelineRunning = false;
      startBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
          <polyline points="22 4 12 14.01 9 11.01"></polyline>
        </svg> Run Complete
      `;
      appendLog(terminalId, 'success', 'All nodes executed successfully. Pipeline run complete!');
      showToast('MLOps Pipeline completed all steps!', 'success');
      return;
    }
    
    currentActiveIndex = index;
    const node = nodes[index];
    const nodeEl = document.getElementById(node.id);
    
    // Set current node to Running
    nodeEl.className = 'pipeline-node status-running';
    const statusEl = nodeEl.querySelector('.node-status');
    if (statusEl) statusEl.textContent = 'Running';
    
    // Animate connector line entering this node
    if (index > 0) {
      const prevLine = document.getElementById(`line-${index}`);
      if (prevLine) {
        prevLine.classList.remove('active');
        prevLine.classList.add('success');
      }
    }
    const nextLine = document.getElementById(`line-${index + 1}`);
    if (nextLine) {
      nextLine.classList.add('active');
    }
    
    appendLog(terminalId, 'info', `Executing node: ${node.name}...`);
    
    // Output logs for this node incrementally
    let logDelay = 0;
    node.logs.forEach((logText, lIdx) => {
      setTimeout(() => {
        if (!pipelineRunning) return;
        appendLog(terminalId, 'info', `[${node.name}] ${logText}`);
      }, (lIdx + 1) * 400);
    });
    
    // Transition Node to Success
    pipelineTimer = setTimeout(() => {
      if (!pipelineRunning) return;
      nodeEl.className = 'pipeline-node status-success';
      if (statusEl) statusEl.textContent = 'Success';
      appendLog(terminalId, 'success', `Node: ${node.name} completed successfully in 1.4s.`);
      
      // Go to next step
      executeStep(index + 1);
    }, 2200);
  }
}

/* ==========================================================================
   PAGE: monitoring.html (Drift Simulator)
   ========================================================================== */
function initMonitoringPage() {
  const terminalId = 'monitoring-terminal';
  const slider = document.getElementById('drift-slider');
  const sliderVal = document.getElementById('drift-val');
  const alertBanner = document.getElementById('drift-alert-banner');
  const alertVal = document.getElementById('alert-drift-idx');
  
  // Seed monitoring terminal
  appendLog(terminalId, 'info', 'Model telemetry connection established.');
  appendLog(terminalId, 'info', 'Drift analyzer running on active feature vector pipeline.');
  
  // Plot mathematical curves for Bell distributions
  // Bell curve equation: y = amplitude * exp(-((x - mean)^2) / (2 * variance^2))
  function generateBellCurvePath(mean, variance, amplitude = 180, scaleX = 400, scaleY = 220) {
    const points = [];
    const steps = 100;
    const startX = 20;
    const endX = 380;
    const width = endX - startX;
    
    for (let i = 0; i <= steps; i++) {
      const xPercent = i / steps;
      const x = startX + xPercent * width;
      // Map x to a normal score
      const normX = (xPercent - 0.5) * 6; // range [-3, 3]
      const exponent = -Math.pow(normX - mean, 2) / (2 * Math.pow(variance, 2));
      const yVal = amplitude * Math.exp(exponent);
      
      // SVG Coordinate system has 0,0 at top-left
      const svgY = scaleY - yVal;
      points.push(`${x.toFixed(1)},${svgY.toFixed(1)}`);
    }
    
    // Return SVG Path data, closing the path to form a fill area
    return `M ${points[0]} ` + points.slice(1).map(p => `L ${p}`).join(' ') + ` L 380,220 L 20,220 Z`;
  }

  const baselineCurve = document.getElementById('curve-baseline');
  const prodCurve = document.getElementById('curve-production');

  // Baseline has constant standard distribution (mean = 0, variance = 1)
  if (baselineCurve) {
    baselineCurve.setAttribute('d', generateBellCurvePath(0, 1));
  }

  function updateCurves(driftValue) {
    const driftPercent = driftValue / 100;
    // Mean shifts from 0 to 1.8 based on drift
    const currentMean = driftPercent * 1.8;
    // Variance flattens out (widens) from 1 to 1.4 based on drift
    const currentVariance = 1 + driftPercent * 0.4;
    
    if (prodCurve) {
      prodCurve.setAttribute('d', generateBellCurvePath(currentMean, currentVariance));
    }
    
    // If drift value is high, trigger anomaly alerts
    if (driftValue > 65) {
      prodCurve.classList.add('drifted');
      if (alertBanner && !alertBanner.classList.contains('active')) {
        alertBanner.classList.add('active');
        alertVal.textContent = (driftPercent).toFixed(2);
        appendLog(terminalId, 'error', `ANOMALY: High feature drift score detected on input features (PSI: ${(driftPercent).toFixed(2)}). Threshold 0.65 exceeded.`);
        showToast('Drift threshold exceeded! Alert generated!', 'warn');
      } else if (alertBanner) {
        alertVal.textContent = (driftPercent).toFixed(2);
      }
    } else {
      if (prodCurve) prodCurve.classList.remove('drifted');
      if (alertBanner && alertBanner.classList.contains('active')) {
        alertBanner.classList.remove('active');
        appendLog(terminalId, 'success', `SYSTEM OK: Covariate drift scores returned below anomaly limits (PSI: ${(driftPercent).toFixed(2)}).`);
        showToast('Drift restored to nominal limits.', 'success');
      }
    }
  }

  if (slider && sliderVal) {
    slider.addEventListener('input', (e) => {
      const val = e.target.value;
      sliderVal.textContent = `${val}%`;
      updateCurves(val);
    });
    // Initial draw
    updateCurves(slider.value);
  }
}

/* ==========================================================================
   PAGE: models.html (Model Registry & Split Testing)
   ========================================================================== */
function initModelsPage() {
  const terminalId = 'models-terminal';
  const splitSlider = document.getElementById('ab-split-slider');
  const v1Badge = document.getElementById('split-v1-val');
  const v2Badge = document.getElementById('split-v2-val');
  
  // Telemetry metric fields
  const outLatency = document.getElementById('comp-latency');
  const outThroughput = document.getElementById('comp-throughput');
  const outMemory = document.getElementById('comp-memory');
  const outErrorRate = document.getElementById('comp-error');
  
  const promoteBtn = document.getElementById('btn-promote-v2');

  appendLog(terminalId, 'info', 'Active routing tables fetched. Dual-endpoint canary gateway initialized.');

  function calculateCompositeMetrics(v2Percent) {
    const v1Percent = 100 - v2Percent;
    
    // Performance constants
    // V1: 24ms, 1200 RPS, 2.4 GB, 0.02% error
    // V2 (Optimized TensorRT + Tensor cores): 9ms, 2600 RPS, 1.8 GB, 0.04% error (initially)
    
    const latV1 = 24;
    const latV2 = 9;
    const latencyVal = ((v1Percent * latV1 + v2Percent * latV2) / 100).toFixed(1);
    
    const tpV1 = 1200;
    const tpV2 = 2600;
    const throughputVal = Math.round((v1Percent * tpV1 + v2Percent * tpV2) / 100);
    
    const memV1 = 2.4;
    const memV2 = 1.8;
    const memoryVal = ((v1Percent * memV1 + v2Percent * memV2) / 100).toFixed(2);
    
    const errV1 = 0.02;
    const errV2 = 0.04;
    const errorVal = ((v1Percent * errV1 + v2Percent * errV2) / 100).toFixed(3);
    
    // Update DOM indicators
    if (outLatency) outLatency.textContent = `${latencyVal} ms`;
    if (outThroughput) outThroughput.textContent = `${throughputVal.toLocaleString()} rps`;
    if (outMemory) outMemory.textContent = `${memoryVal} GB`;
    if (outErrorRate) outErrorRate.textContent = `${errorVal}%`;
  }

  if (splitSlider) {
    splitSlider.addEventListener('input', (e) => {
      const v2 = parseInt(e.target.value);
      const v1 = 100 - v2;
      
      v1Badge.textContent = `${v1}%`;
      v2Badge.textContent = `${v2}%`;
      
      // Style dynamic slider track background
      splitSlider.style.background = `linear-gradient(to right, var(--info) 0%, var(--info) ${v1}%, var(--primary) ${v1}%, var(--primary) 100%)`;
      
      calculateCompositeMetrics(v2);
    });
    
    // Initial calculate
    calculateCompositeMetrics(parseInt(splitSlider.value));
  }

  if (promoteBtn) {
    promoteBtn.addEventListener('click', () => {
      if (splitSlider) {
        splitSlider.value = 100;
        splitSlider.dispatchEvent(new Event('input'));
        
        appendLog(terminalId, 'success', 'CANARY SUCCESS: Promoted Model v2.0.0-Beta to 100% Active Production. Static routing endpoints compiled.');
        showToast('Canary version promoted to 100% Production!', 'success');
        
        // Disable promote button since v2 is already at 100%
        promoteBtn.setAttribute('disabled', 'true');
        promoteBtn.textContent = 'Successfully Promoted';
      }
    });
  }
}
