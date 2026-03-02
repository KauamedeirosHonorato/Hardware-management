# ITAM Workstation & Lifecycle Management 💻
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D%2016-brightgreen.svg)](https://nodejs.org/)
[![VanillaJS](https://img.shields.io/badge/Frontend-Vanilla_JS-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Design](https://img.shields.io/badge/Design-Glassmorphism-blue.svg)]()

> *🌎 Português (Brasil) abaixo.*

---

## 🇺🇸 English Version

### Enterprise IT Asset Management (ITAM) Demonstration
This project is an advanced, Client-Server demonstration of a **Hardware Lifecycle Management System** utilizing the **State Machine Design Pattern**. It bypasses browser-level security sandboxing to read deep hardware parameters (CPU Clock, RAM amount, Motherboard Manufacturer, GPU Models) directly from the Operating System via a Node.js API, serving it to a sleek, glassmorphic UI.

### Key Features
1. **True Hardware Scanning**: Unlike standard web apps confined by Web API sandboxes, a lightweight Node.JS backend extracts exact OS-level metrics (e.g., `Intel Core i5-13400K`, `ASRock Z790 Pro`) using `systeminformation`.
2. **State Pattern Architecture**: The lifecycle of every hardware piece (CPU, RAM, PSU) is strictly controlled by a State Pattern. Components jump logically between `Active` -> `Diagnostic` -> `Waiting for Part` -> `Repaired` -> `Discarded`.
3. **Health Metrics (TCO)**: Each component possesses a global "Health Bar". Software incidents reported reduce health dynamically based on the configured *Severity Rating*, mimicking real-world wear-out or critical surges.
4. **Master-Detail Flow**: Smooth transitions reflecting the entire Workstation's global health down to individual component actions.

### Getting Started

#### Prerequisites
- Node.js (v16+ recommended)

#### Installation & Run
1. Clone this repository or open the project folder.
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Run the backend telemetry server:
   ```bash
   node server.js
   ```
4. The backend will automatically serve both the API and the Application. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

### Architecture
- **Backend (Node.js/Express)**: Uses `systeminformation` to safely fetch Kernel-level queries about the local computer. Exposes `/api/hardware` payload.
- **Frontend (Vanilla HTML/CSS/JS)**: Clean, zero-framework implementation. The entire logic relies on strict Object-Oriented Principles (`class State`, `class HardwareComponent`).

---

## 🇧🇷 Versão Português (Brasil)

### Demonstração: Sistema de Gestão de Ativos de TI e Manutenção Corporativo
Este projeto é uma demonstração avançada (Cliente-Servidor) de um **Sistema de Gerenciamento do Ciclo de Vida de Hardware**, implementado estritamente através do Padrão de Projeto **Máquina de Estados (State Pattern)**. 

O sistema ultrapassa os limites técnicos de segurança de navegadores (Sandbox) e se comunica diretamente com o Sistema Operacional via Node.js para recuperar dados 100% reais do seu Computador (Frequência Exata de Processamento, Fabricante da Placa-mãe, Dispositivos Gráficos) e entregá-los para um sistema Client-side com um visual moderno do tipo *Glassmorphism*.

### Principais Características
1. **Varredura Real Definitiva**: Para demonstrar alto nível empresarial, o sistema possui um motor em Node.Js acoplado a biblioteca `systeminformation` para puxar identificações literais de hardware como `Intel Core i5-13400K` dependendo dos drivers ativados em sua máquina base.
2. **Máquina de Estados (State Pattern)**: Cada componente na frota (RAM, Placa, Monitor) não possui status arbitrários; eles estão vinculados a classes de estado. Somente são emitidos botões de ação permitidos pela regra de negócios e o fluxo sempre deve seguir a lógica (ex: `Ativo` para `Descartado` e término da vida útil irreversível do componente).
3. **Cálculo de Saúde Visual (Health Metric)**: Peças sofrem degradação atrelada a relatórios de incidentes. Problemas "Críticos" zeram a saúde da placa, ativando imediatamente as restrições arquiteturais da máquina de estados.
4. **Resumo Global de Workstation**: Uma dashboard resumindo a integridade global do PC atrelado ao cálculo matemático do desgaste de seus componentes individuais.

### Como Executar (Ambiente Local)

#### Pré-requisitos
- Ter o Node.js instalado (v16.0 ou superior).

#### Como rodar
1. Acesse o diretório do projeto onde o `server.js` se encontra.
2. Baixe os pacotes de varredura do OS rodando uma vez:
   ```bash
   npm install
   ```
3. Ligue o Servidor Backend:
   ```bash
   node server.js
   ```
4. O próprio backend subirá as portas e passará a escutar requisições de Hardware. Basta abrir seu navegador no endereço local:
   ```
   http://localhost:3000
   ```

### Pontos Técnicos / Core
Todo o Front-End é escrito visando total independência de frameworks (Vanilla), operando através do poder da Orientação a Objetos no Javascript moderno. Os scripts controlam a renderização DOM puramente emulando os componentes do ciclo de vida requisitados pela empresa.
