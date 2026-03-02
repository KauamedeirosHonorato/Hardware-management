// app.js

// --- STATE MACHINE ---
class State {
    constructor(context, name, cssClass) {
        this.context = context;
        this.name = name;
        this.cssClass = cssClass;
    }
    getName() { return this.name; }
    getCssClass() { return this.cssClass; }

    reportIncident(details, severity) { this._invalidAction("Reportar Incidente"); }
    startDiagnostic() { this._invalidAction("Iniciar Diagnóstico"); }
    orderPart(partName) { this._invalidAction("Solicitar Peça"); }
    replacePart(partName) { this._invalidAction("Substituir Peça"); }
    repair() { this._invalidAction("Reparar"); }
    discard(reason) { this._invalidAction("Descartar"); }
    activate() { this._invalidAction("Ativar"); }

    _invalidAction(actionName) {
        alert(`Ação inválida: Não é possível '${actionName}' no estado '${this.name}'.`);
    }

    getAvailableActions() { return []; }
}

class ActiveState extends State {
    constructor(context) { super(context, "Ativo", "Ativo"); }

    reportIncident(details, severity) {
        let healthPenalty = 0;
        if (severity === 'low') healthPenalty = 5;
        if (severity === 'medium') healthPenalty = 15;
        if (severity === 'high') healthPenalty = 40;
        if (severity === 'critical') healthPenalty = 100;

        this.context.reduceHealth(healthPenalty);
        this.context.addLog(`Incidente [${severity}]: ${details} (-${healthPenalty}% Vida Útil)`);

        if (this.context.health > 0) {
            this.context.setState(new DiagnosticState(this.context));
        } else {
            this.context.setState(new DiscardedState(this.context));
        }
    }

    discard(reason) {
        this.context.reduceHealth(100);
        this.context.addLog(`Equipamento descartado diretamente: ${reason}`);
        this.context.setState(new DiscardedState(this.context));
    }

    getAvailableActions() {
        return [
            { label: "Reportar Incidente", type: "primary", action: () => openModal("Reportar Incidente", "Descreva o problema:", "reportIncident", true) },
            { label: "Descartar", type: "danger", action: () => openModal("Descartar Componente", "Motivo do descarte:", "discard", false) }
        ];
    }
}

class DiagnosticState extends State {
    constructor(context) { super(context, "Em Diagnóstico", "Diagnóstico"); }

    orderPart(partName) {
        this.context.addLog(`Peça solicitada: ${partName}`);
        this.context.setState(new WaitingPartState(this.context));
    }

    repair() {
        this.context.addLog("Reparado durante o diagnóstico (nenhuma peça necessária).");
        this.context.setState(new RepairedState(this.context));
    }

    replacePart(partName) {
        this.context.addLog(`Peça substituída diretamente: ${partName}`);
        this.context.restoreHealth(20);
        this.context.setState(new RepairedState(this.context));
    }

    discard(reason) {
        this.context.reduceHealth(100);
        this.context.addLog(`Conclusão do Diagnóstico: Irreparável. Motivo: ${reason}`);
        this.context.setState(new DiscardedState(this.context));
    }

    getAvailableActions() {
        return [
            { label: "Solicitar Peça", type: "primary", action: () => openModal("Solicitar Peça", "Nome da peça:", "orderPart", false) },
            { label: "Substituir Peça (Estoque)", type: "secondary", action: () => openModal("Substituir Peça", "Nome da peça trocada:", "replacePart", false) },
            { label: "Reparar (Sem Peças)", type: "secondary", action: () => window.activeComponent.repair() },
            { label: "Declarar Irreparável", type: "danger", action: () => openModal("Descartar Componente", "Motivo técnico:", "discard", false) }
        ];
    }
}

class WaitingPartState extends State {
    constructor(context) { super(context, "Aguardando Peça", "Aguardando"); }

    replacePart(partName) {
        this.context.addLog(`A peça solicitada chegou e foi instalada: ${partName}`);
        this.context.restoreHealth(30);
        this.context.setState(new RepairedState(this.context));
    }

    getAvailableActions() {
        return [
            { label: "Registrar Chegada & Instalação", type: "primary", action: () => openModal("Instalar Peça Solicitada", "Confirme as peças instaladas:", "replacePart", false) }
        ];
    }
}

class RepairedState extends State {
    constructor(context) { super(context, "Reparado", "Reparado"); }

    activate() {
        this.context.addLog("O componente passou nos testes e retornou à operação ativa.");
        this.context.setState(new ActiveState(this.context));
    }

    getAvailableActions() {
        return [
            { label: "Homologar & Ativar", type: "primary", action: () => window.activeComponent.activate() }
        ];
    }
}

class DiscardedState extends State {
    constructor(context) { super(context, "Descartado", "Descartado"); }

    getAvailableActions() {
        return [];
    }
}

// --- HARDWARE & WORKSTATION ENTITIES ---

class HardwareComponent {
    constructor(type, name, idTag, initialHealth = 100, icon = "💻") {
        this.type = type;
        this.name = name;
        this.idTag = idTag;
        this.health = initialHealth;
        this.icon = icon;
        this.log = [];
        this.state = new ActiveState(this);

        let initialMsg = `Detectado pelo Navegador: ${name}`;
        if (idTag === "Not Detectable") initialMsg = `Especificação Base do Dispositivo: ${name}`;

        this.addLog(initialMsg);
    }

    setState(state) {
        this.state = state;
        this.addLog(`Transição -> ${state.getName()}`);
        updateUI();
    }

    addLog(message) {
        const time = new Date().toLocaleTimeString('pt-BR');
        this.log.unshift({ time, message, cssClass: this.state.getCssClass() });
        if (window.activeComponent === this) renderSelectedComponentDetails();
    }

    reduceHealth(amount) {
        this.health = Math.max(0, this.health - amount);
        this.addLog(`Vida útil sofreu redução de ${amount}%. Status atual: ${this.health}%`);
        window.workstation.updateGlobalHealth();
        updateUI();
    }

    restoreHealth(amount) {
        this.health = Math.min(100, this.health + amount);
        this.addLog(`Manutenção restaurou vida útil. Status atual: ${this.health}%`);
        window.workstation.updateGlobalHealth();
        updateUI();
    }

    // Delegações
    reportIncident(details, severity) { this.state.reportIncident(details, severity); }
    startDiagnostic() { this.state.startDiagnostic(); }
    orderPart(partName) { this.state.orderPart(partName); }
    replacePart(partName) { this.state.replacePart(partName); }
    repair() { this.state.repair(); }
    discard(reason) { this.state.discard(reason); }
    activate() { this.state.activate(); }
}

class Workstation {
    constructor(name, id) {
        this.name = name;
        this.id = id;
        this.components = [];
        this.globalHealth = 100;
    }

    addComponent(component) {
        this.components.push(component);
        this.updateGlobalHealth();
    }

    updateGlobalHealth() {
        if (this.components.length === 0) return;
        const total = this.components.reduce((acc, curr) => acc + curr.health, 0);
        this.globalHealth = Math.round(total / this.components.length);
        renderWorkstationStatus();
    }
}

// --- HARDWARE DETECTION LOGIC ---
async function detectHardware() {
    try {
        const response = await fetch('/api/hardware');
        if (!response.ok) throw new Error('Backend indisponível');

        const hwData = await response.json();

        // Use real backend data for initialization
        window.workstation = new Workstation(hwData.workstation.name, `WS-${Math.floor(Math.random() * 10000)}`);
        window.activeComponent = null;

        hwData.components.forEach(comp => {
            window.workstation.addComponent(new HardwareComponent(comp.type, comp.name, comp.tag, 100, comp.icon));
        });

    } catch (error) {
        console.warn("Backend não encontrado, usando Fallback do Navegador", error);

        // Fallback for when the node server isn't running
        const platform = navigator.userAgentData ? navigator.userAgentData.platform : navigator.platform;
        window.workstation = new Workstation(`Acesso do navegador em: ${platform}`, `ID-${Math.floor(Math.random() * 1000)}`);
        window.activeComponent = null;
        window.workstation.addComponent(new HardwareComponent("CPU", "Processador Padrão", "CPU-WEB", 100, "⚙️"));
        window.workstation.addComponent(new HardwareComponent("RAM", "Memória RAM", "RAM-WEB", 100, "🔲"));
        window.workstation.addComponent(new HardwareComponent("Motherboard", "Placa Base Desconhecida", "MOCK", 95, "🎛️"));
    }
}

// --- UI LOGIC ---
function getHealthColor(health) {
    if (health >= 70) return 'var(--health-good)';
    if (health >= 30) return 'var(--health-warn)';
    return 'var(--health-crit)';
}

function renderWorkstationStatus() {
    document.getElementById('ws-name').textContent = window.workstation.name;
    const wsBar = document.getElementById('ws-health-fill');
    const wsText = document.getElementById('ws-health-text');

    wsBar.style.width = `${window.workstation.globalHealth}%`;
    const wsColor = getHealthColor(window.workstation.globalHealth);
    wsBar.style.backgroundColor = wsColor;
    wsBar.style.boxShadow = `0 0 15px ${wsColor}`;

    let textStatus = "Saudável";
    if (window.workstation.globalHealth < 70) textStatus = "Atenção Requerida";
    if (window.workstation.globalHealth < 40) textStatus = "Crítico";

    wsText.textContent = `${window.workstation.globalHealth}% - ${textStatus}`;
}

function renderComponentGrid() {
    const grid = document.getElementById('component-grid');
    grid.innerHTML = '';

    window.workstation.components.forEach((comp, index) => {
        const card = document.createElement('div');
        card.className = `grid-card glass ${window.activeComponent === comp ? 'active-selection' : ''}`;
        card.onclick = () => selectComponent(comp);

        const healthColor = getHealthColor(comp.health);

        card.innerHTML = `
            <div class="gc-header">
                <div class="gc-icon">${comp.icon}</div>
                <span class="badge ${comp.state.getCssClass()}">${comp.state.getName()}</span>
            </div>
            <div class="gc-info">
                <h4>${comp.name}</h4>
                <span class="gc-id">${comp.idTag}</span>
            </div>
            <div class="gc-health">
                <div class="gc-h-label">
                    <span>Integridade</span>
                    <span>${comp.health}%</span>
                </div>
                <div class="health-bar-bg">
                    <div class="health-bar-fill" style="width: ${comp.health}%; background-color: ${healthColor}; box-shadow: 0 0 12px ${healthColor}"></div>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function selectComponent(component) {
    window.activeComponent = component;

    document.getElementById('select-prompt').classList.add('hidden');
    document.getElementById('details-content').classList.remove('hidden');
    document.getElementById('log-card').classList.remove('hidden');

    renderComponentGrid();
    renderSelectedComponentDetails();
}

function renderSelectedComponentDetails() {
    if (!window.activeComponent) return;
    const comp = window.activeComponent;

    document.getElementById("comp-icon").textContent = comp.icon;
    document.getElementById("comp-name").textContent = comp.name;
    document.getElementById("comp-id").textContent = comp.idTag;

    const badge = document.getElementById("state-badge");
    badge.textContent = comp.state.getName();
    badge.className = `badge ${comp.state.getCssClass()}`;

    const healthFill = document.getElementById("comp-health-fill");
    const healthColor = getHealthColor(comp.health);
    healthFill.style.width = `${comp.health}%`;
    healthFill.style.backgroundColor = healthColor;
    healthFill.style.boxShadow = `0 0 15px ${healthColor}`;
    document.getElementById("comp-health-text").textContent = `${comp.health}%`;

    const actionsContainer = document.getElementById("action-buttons");
    actionsContainer.innerHTML = '';
    const actions = comp.state.getAvailableActions();

    if (actions.length === 0) {
        actionsContainer.innerHTML = `<button class="btn btn-secondary" disabled>Nenhuma ação disponível (Estado Terminal)</button>`;
    } else {
        actions.forEach(actionObj => {
            const btn = document.createElement("button");
            btn.className = `btn btn-${actionObj.type}`;
            btn.textContent = actionObj.label;
            btn.onclick = actionObj.action;
            actionsContainer.appendChild(btn);
        });
    }

    const logContainer = document.getElementById("log-container");
    logContainer.innerHTML = '';
    comp.log.forEach(entry => {
        const div = document.createElement("div");
        div.className = `log-item log-${entry.cssClass}`;
        div.innerHTML = `<span class="log-time">${entry.time}</span> ${entry.message}`;
        logContainer.appendChild(div);
    });
}

// --- MODAL LOGIC ---
let currentModalAction = null;
let modalRequiresSeverity = false;

function openModal(title, label, actionVar, showSeverity = false) {
    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-input-label").textContent = label;
    document.getElementById("modal-input").value = "";

    modalRequiresSeverity = showSeverity;
    const sevContainer = document.getElementById("severity-container");
    if (showSeverity) {
        sevContainer.classList.remove("hidden");
    } else {
        sevContainer.classList.add("hidden");
    }

    document.getElementById("modal-overlay").classList.remove("hidden");
    currentModalAction = actionVar;
    document.getElementById("modal-input").focus();
}

function closeModal() {
    document.getElementById("modal-overlay").classList.add("hidden");
    currentModalAction = null;
    modalRequiresSeverity = false;
}

function confirmModal() {
    if (!window.activeComponent) return;

    const inputVal = document.getElementById("modal-input").value.trim();
    if (!inputVal) {
        alert("Por favor, preencha o campo de detalhes!");
        return;
    }

    if (currentModalAction && typeof window.activeComponent[currentModalAction] === 'function') {
        if (modalRequiresSeverity) {
            const sev = document.getElementById("incident-severity").value;
            window.activeComponent[currentModalAction](inputVal, sev);
        } else {
            window.activeComponent[currentModalAction](inputVal);
        }
    }

    closeModal();
    updateUI();
}

function updateUI() {
    renderWorkstationStatus();
    renderComponentGrid();
    if (window.activeComponent) {
        renderSelectedComponentDetails();
    }
}

// On Load
document.addEventListener("DOMContentLoaded", async () => {
    // 1. Fetch real hardware backend data
    await detectHardware();

    // 2. Hide loader and show main app
    const loader = document.getElementById("global-loader");
    const mainContent = document.getElementById("main-content");

    if (loader && mainContent) {
        loader.classList.add("hidden");
        mainContent.style.opacity = 1;
        mainContent.style.pointerEvents = "all";
    }

    // 3. Render final UI
    updateUI();
});
