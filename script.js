/**
 * Szymon Sławomir Spyra - Interactive Product Engineering Portfolio
 * Built with raw vanilla JavaScript featuring:
 * 1. Interactive Canvas Particle Engine with Physics & Vector Forces
 * 2. Full-fledged Interactive Command Line Terminal with Command History & Product Tech Stack Inspection
 * 3. UI Dynamic Effects & Smooth Navigation Controllers
 */

// ============================================================================
// 1. ADVANCED CANVAS PARTICLE SYSTEM & VECTOR PHYSICS ENGINE
// ============================================================================
class Vector2D {
    constructor(x = 0, y = 0) {
        this.x = x;
        this.y = y;
    }

    add(v) {
        this.x += v.x;
        this.y += v.y;
        return this;
    }

    sub(v) {
        this.x -= v.x;
        this.y -= v.y;
        return this;
    }

    mult(n) {
        this.x *= n;
        this.y *= n;
        return this;
    }

    mag() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }

    normalize() {
        let m = this.mag();
        if (m !== 0) {
            this.mult(1 / m);
        }
        return this;
    }

    static dist(v1, v2) {
        let dx = v1.x - v2.x;
        let dy = v1.y - v2.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
}

class PhysicsParticle {
    constructor(x, y, boundsWidth, boundsHeight) {
        this.position = new Vector2D(x, y);
        this.velocity = new Vector2D((Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 1.4);
        this.acceleration = new Vector2D(0, 0);
        this.radius = Math.random() * 2 + 1;
        this.baseColor = '#00f2fe';
        this.maxSpeed = 2.0;
        this.boundsWidth = boundsWidth;
        this.boundsHeight = boundsHeight;
    }

    applyForce(force) {
        this.acceleration.add(force);
    }

    update() {
        this.velocity.add(this.acceleration);
        if (this.velocity.mag() > this.maxSpeed) {
            this.velocity.normalize().mult(this.maxSpeed);
        }
        this.position.add(this.velocity);
        this.acceleration.mult(0);

        if (this.position.x < 0) {
            this.position.x = 0;
            this.velocity.x *= -1;
        } else if (this.position.x > this.boundsWidth) {
            this.position.x = this.boundsWidth;
            this.velocity.x *= -1;
        }

        if (this.position.y < 0) {
            this.position.y = 0;
            this.velocity.y *= -1;
        } else if (this.position.y > this.boundsHeight) {
            this.position.y = this.boundsHeight;
            this.velocity.y *= -1;
        }
    }

    draw(ctx) {
        ctx.beginPath();
        ctx.arc(this.position.x, this.position.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.baseColor;
        ctx.fill();
    }
}

class BackgroundParticleEngine {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.particleCount = 80;
        this.connectionRadius = 150;
        this.mouse = { position: new Vector2D(-1000, -1000), radius: 160 };

        this.init();
        this.animate();
        this.registerEvents();
    }

    init() {
        this.resize();
        this.createParticlePool();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticlePool() {
        this.particles = [];
        for (let i = 0; i < this.particleCount; i++) {
            let x = Math.random() * this.canvas.width;
            let y = Math.random() * this.canvas.height;
            this.particles.push(new PhysicsParticle(x, y, this.canvas.width, this.canvas.height));
        }
    }

    registerEvents() {
        window.addEventListener('resize', () => {
            this.resize();
            this.createParticlePool();
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.position.x = e.clientX;
            this.mouse.position.y = e.clientY;
        });

        window.addEventListener('mouseleave', () => {
            this.mouse.position.x = -1000;
            this.mouse.position.y = -1000;
        });
    }

    renderConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                let p1 = this.particles[i];
                let p2 = this.particles[j];
                let d = Vector2D.dist(p1.position, p2.position);

                if (d < this.connectionRadius) {
                    let alpha = 1.0 - (d / this.connectionRadius);
                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.position.x, p1.position.y);
                    this.ctx.lineTo(p2.position.x, p2.position.y);
                    this.ctx.strokeStyle = `rgba(0, 242, 254, ${alpha * 0.7})`;
                    this.ctx.lineWidth = 0.6;
                    this.ctx.stroke();
                }
            }
        }
    }

    processMouseInteraction() {
        for (let p of this.particles) {
            let d = Vector2D.dist(p.position, this.mouse.position);
            if (d < this.mouse.radius && d > 0) {
                let forceMagnitude = (this.mouse.radius - d) / this.mouse.radius;
                let repulse = new Vector2D(p.position.x - this.mouse.position.x, p.position.y - this.mouse.position.y);
                repulse.normalize().mult(forceMagnitude * 0.5);
                p.applyForce(repulse);
            }
        }
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.processMouseInteraction();

        for (let p of this.particles) {
            p.update();
            p.draw(this.ctx);
        }

        this.renderConnections();
        requestAnimationFrame(() => this.animate());
    }
}

// ============================================================================
// 2. INTERACTIVE PRODUCT TERMINAL & CLI COMMAND ENGINE
// ============================================================================
class SystemTerminalEngine {
    constructor(bodyId, inputId) {
        this.body = document.getElementById(bodyId);
        this.input = document.getElementById(inputId);
        this.history = [];
        this.historyIdx = -1;

        this.commandRegistry = {
            'help': {
                description: 'Displays a complete list of system commands.',
                action: () => this.showHelp()
            },
            'bio': {
                description: 'Shows professional background and Staff Product Engineer summary.',
                action: () => "Szymon Sławomir Spyra — Staff Product Engineer & Full-Stack Architect with 8+ years experience in Node.js, React, Knex.js, and MySQL."
            },
            'stack': {
                description: 'Lists full product engineering technology stack.',
                action: () => `<strong>Product Engineering Tech Stack:</strong><br>` +
                              `• <em>Backend & DB:</em> Node.js, Express, Knex.js, MySQL, PostgreSQL, Redis, REST APIs<br>` +
                              `• <em>Frontend:</em> React, JavaScript (ES6+), TypeScript, Ember.js, Handlebars<br>` +
                              `• <em>Systems & Systems Tuning:</em> C, C++, C#, System Architecture<br>` +
                              `• <em>Workflows:</em> Git, CI/CD, Docker, Async Communication, Open Source`
            },
            'ghost': {
                description: 'Checks alignment with Ghost Staff Product Engineer requirements.',
                action: () => "• <strong>Full-Stack Mastery:</strong> High-performance Node.js backend + modern React UI.<br>" +
                              "• <strong>Database Optimization:</strong> Deep experience with Knex.js, relational schema design, and Redis caching.<br>" +
                              "• <strong>Open Source & Async:</strong> Passionate about open-source platforms, transparent metrics, and self-directed async collaboration."
            },
            'experience': {
                description: 'Displays product engineering record.',
                action: () => "8+ Years of Senior/Staff Product Engineering experience architecting scalable web microservices, high-concurrency SQL query builders with Knex.js, and intuitive user interfaces."
            },
            'education': {
                description: 'Displays university credentials.',
                action: () => "Jagiellonian University (Uniwersytet Jagielloński) in Kraków, Poland.<br>Academic Duration: October 2023 – June 2026. Specialization in Computer Science & Applied Mathematics."
            },
            'languages': {
                description: 'Displays spoken language proficiencies.',
                action: () => "• Polish (Native Speaker / Polski)<br>• English (Fluent / Technical Mastery)<br>• Spanish (Proficient / Español)"
            },
            'contact': {
                description: 'Displays official direct communication email.',
                action: () => "Official Email: <a href='mailto:math20250101@gmail.com' style='color:#00f2fe;'>math20250101@gmail.com</a>"
            },
            'clear': {
                description: 'Clears terminal buffer window.',
                action: () => { this.body.innerHTML = ''; return null; }
            },
            'whoami': {
                description: 'Prints current session identifier.',
                action: () => "guest@spyra-product-core [Role: Recruiter / Engineering Evaluator]"
            },
            'sysinfo': {
                description: 'Displays system core version and runtime specs.',
                action: () => `OS Kernel: Spyra-Product-Core-x86_64 v8.2.0<br>Uptime: ${Math.floor(performance.now() / 1000)} seconds<br>Engine: Raw Vanilla JS V8 Runtime`
            }
        };

        this.init();
    }

    init() {
        if (!this.input) return;

        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                let cmd = this.input.value.trim().toLowerCase();
                if (cmd.length > 0) {
                    this.history.push(cmd);
                    this.historyIdx = this.history.length;
                    this.processCommand(cmd);
                }
                this.input.value = '';
            } else if (e.key === 'ArrowUp') {
                if (this.historyIdx > 0) {
                    this.historyIdx--;
                    this.input.value = this.history[this.historyIdx];
                }
            } else if (e.key === 'ArrowDown') {
                if (this.historyIdx < this.history.length - 1) {
                    this.historyIdx++;
                    this.input.value = this.history[this.historyIdx];
                } else {
                    this.historyIdx = this.history.length;
                    this.input.value = '';
                }
            }
        });
    }

    showHelp() {
        let output = "Available Commands in Spyra Product CLI:<br><br>";
        for (let key in this.commandRegistry) {
            output += `  <span class="highlight" style="display:inline-block; width:110px;">${key}</span> - ${this.commandRegistry[key].description}<br>`;
        }
        return output;
    }

    processCommand(cmdStr) {
        this.writeLine(`spyra-kernel$&nbsp;${cmdStr}`, 'prompt-line');

        if (this.commandRegistry[cmdStr]) {
            let res = this.commandRegistry[cmdStr].action();
            if (res) {
                this.writeLine(res);
            }
        } else {
            this.writeLine(`Command not found: '${cmdStr}'. Type <span class="highlight">'help'</span> for available options.`, 'error');
        }

        this.body.scrollTop = this.body.scrollHeight;
    }

    writeLine(text, cssClass = '') {
        let el = document.createElement('div');
        el.className = `terminal-line ${cssClass}`;
        el.innerHTML = text;
        this.body.appendChild(el);
    }
}

// ============================================================================
// 3. UI CONTROLLER & SMOOTH SCROLL ROUTER
// ============================================================================
class UIController {
    static setupNavigation() {
        let links = document.querySelectorAll('a[href^="#"]');
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                let targetId = link.getAttribute('href');
                if (targetId === '#') return;
                let targetElem = document.querySelector(targetId);
                if (targetElem) {
                    targetElem.scrollIntoView({
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    static setupTerminalButtonEffects() {
        let closeBtn = document.querySelector('.btn-close');
        let minBtn = document.querySelector('.btn-minimize');
        let maxBtn = document.querySelector('.btn-maximize');
        let terminalBody = document.getElementById('terminal-body');

        if (closeBtn && terminalBody) {
            closeBtn.addEventListener('click', () => {
                terminalBody.innerHTML = '<div class="terminal-line error">Terminal session closed. Refresh to reload.</div>';
            });
        }
        if (minBtn && terminalBody) {
            minBtn.addEventListener('click', () => {
                terminalBody.style.display = terminalBody.style.display === 'none' ? 'block' : 'none';
            });
        }
        if (maxBtn && terminalBody) {
            maxBtn.addEventListener('click', () => {
                terminalBody.style.minHeight = terminalBody.style.minHeight === '500px' ? '250px' : '500px';
            });
        }
    }
}

// Global Application Entrypoint
document.addEventListener('DOMContentLoaded', () => {
    new BackgroundParticleEngine('bg-canvas');
    new SystemTerminalEngine('terminal-body', 'terminal-input');
    UIController.setupNavigation();
    UIController.setupTerminalButtonEffects();
});
