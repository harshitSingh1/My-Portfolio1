import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaGithub, FaLinkedin, FaEnvelope, FaTerminal } from 'react-icons/fa';

const Terminal = () => {
  const [terminalContent, setTerminalContent] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef(null);
  const terminalEndRef = useRef(null);
  const hasLoadedTerminal = useRef(false);
  const terminalContentRef = useRef(null);

  const commands = {
    help: {
      description: "List all available commands",
      execute: () => addResponse([
        "Available commands:",
        ...Object.entries(commands).map(([cmd, { description }]) =>
          `  ${cmd.padEnd(12)} ${description}`
        ),
        " ",
        "Press ↑/↓ to navigate command history",
        "Press Tab to autocomplete commands"
      ])
    },
    clear: {
      description: "Clear terminal screen",
      execute: () => setTerminalContent([])
    },
    intro: {
      description: "Display introduction",
      execute: () => addResponse([
        "Harshit Singh, Software Developer",
        " ",
        "B.Tech in Computer Science and Engineering",
        "Bennett University (Graduated, CGPA 9.34)",
        " ",
        "Specializing in:",
        "• Full-Stack Development (React/Node)",
        "• AI and Cloud integrations",
        "• Cybersecurity and Networking",
      ])
    },
    achievements: {
      description: "List key achievements",
      execute: () => addResponse([
        "🏆 Notable Achievements:",
        "• Won 10+ hackathons including Learn2Build 2024 and InsightMed Hacks",
        "• Developed SEO platform with over 3 million impressions",
        "• 5 star rating on HackerRank for C++",
        "• Solved over 1000 DSA problems on LeetCode and CodeChef"
      ])
    },
    certificates: {
      description: "List professional certificates",
      execute: () => addResponse([
        "📜 Professional Certifications:",
        "1. Working as a Software Engineer Job Simulation (Forage)",
        "2. Cyber Job Simulation by Deloitte (Forage)",
        "3. Certified System Administrator (ServiceNow)",
        "4. Certified Application Developer (ServiceNow)",
        " ",
        "Type 'view cert <number>' for details"
      ])
    },
    projects: {
      description: "List key projects",
      execute: () => addResponse([
        "💻 Notable Projects:",
        "1. ShikshaSathi AI: Voice-first AI teaching platform",
        "2. SpendSense: Scalable AI-powered financial platform",
        "3. CivicLens: Full-stack platform with RBAC",
        " ",
        "Type 'view project <number>' for details"
      ])
    },
    contact: {
      description: "Show contact information",
      execute: () => addResponse([
        "📨 Contact Information:",
        "Email:    sharshitsingh007@gmail.com",
        "LinkedIn: linkedin.com/in/harshit-singh-06834221b",
        "GitHub:   github.com/harshitSingh1",
        "Phone:    +91 6394441778",
        " ",
        "Click the icons below to connect"
      ])
    }
  };

  useEffect(() => {
    if (!hasLoadedTerminal.current) {
      addResponse([
        "Welcome to My Interactive Portfolio Terminal!",
        " ",
        "Type 'help' to see available commands",
        " "
      ]);
      hasLoadedTerminal.current = true;
    }
  }, []);


  useEffect(() => {
    if (terminalContentRef.current) {
      terminalContentRef.current.scrollTop = terminalContentRef.current.scrollHeight;
    }
  }, [terminalContent]);

  const handleKeyDown = (e) => {
    if (!isFocused) return;

    if (e.key === 'ArrowUp' && historyIndex > 0) {
      e.preventDefault();
      setHistoryIndex(historyIndex - 1);
      setInputValue(commandHistory[historyIndex - 1]);
    }

    if (e.key === 'ArrowDown' && historyIndex < commandHistory.length) {
      e.preventDefault();
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setInputValue(commandHistory[newIndex] || '');
    }

    if (e.key === 'Tab' && !e.shiftKey && inputValue.trim()) {
      const matchingCommands = Object.keys(commands).filter(cmd =>
        cmd.startsWith(inputValue.toLowerCase())
      );
      if (matchingCommands.length === 1 && matchingCommands[0] !== inputValue) {
        e.preventDefault();
        setInputValue(matchingCommands[0]);
      }
    }
  };


  const addResponse = (lines) => {
    setTerminalContent(prev => [
      ...prev,
      ...lines.map(line => ({ type: 'response', content: line }))
    ]);
  };

  const handleCommand = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setCommandHistory(prev => [...prev, inputValue]);
    setHistoryIndex(commandHistory.length + 1);

    setTerminalContent(prev => [...prev, { type: 'command', content: inputValue }]);

    const cmd = inputValue.split(' ')[0].toLowerCase();
    if (Object.hasOwn(commands, cmd)) {
      commands[cmd].execute();
    } else if (inputValue.startsWith('view cert')) {
      const num = parseInt(inputValue.split(' ')[2]);
      viewCertificate(num);
    } else if (inputValue.startsWith('view project')) {
      const num = parseInt(inputValue.split(' ')[2]);
      viewProject(num);
    } else if (inputValue) {
      addResponse([`Command not found: ${inputValue}. Type 'help' for available commands`]);
    }

    setInputValue('');
  };

  const viewCertificate = (num) => {
    const certs = [
      "Working as a Software Engineer at a Start Up Job Simulation (Forage) (Jul 2026)",
      "Deloitte: Cyber Job Simulation (Forage) (Apr 2026)",
      "Certified System Administrator (ServiceNow) (Apr 2025)",
      "Certified Application Developer (ServiceNow) (Apr 2025)"
    ];

    if (num >= 1 && num <= certs.length) {
      addResponse([`🔐 ${certs[num - 1]}`]);
    } else {
      addResponse(["Invalid certificate number. Type 'certificates' to see list"]);
    }
  };

  const viewProject = (num) => {
    const projects = [
      "ShikshaSathi AI: Voice-first AI teaching platform generating multilingual lessons, quizzes, visual learning flows, and AI narration with Gemini, ElevenLabs, structured prompt engineering, and speech recognition. (Jun 2026)",
      "SpendSense: Scalable AI-powered financial intelligence platform with 15+ wealth planning tools, modular REST APIs, secure authentication, and MongoDB-backed architecture for personalized financial insights. (Apr 2026)",
      "CivicLens: Scalable full-stack platform with role-based access control (RBAC) and structured workflows. (Nov 2025)"
    ];

    if (num >= 1 && num <= projects.length) {
      addResponse([`🛠️ ${projects[num - 1]}`]);
    } else {
      addResponse(["Invalid project number. Type 'projects' to see list"]);
    }
  };

  return (
            <div className="terminal-container bg-gray-900/80 backdrop-blur-md rounded-xl border border-blue-700/50 overflow-hidden shadow-2xl relative z-10 flex flex-col h-[min(32rem,80dvh)]">
              {/* Terminal Header */}
              <div className="flex items-center px-4 py-3 bg-gray-800/90 border-b border-blue-600/30">
                <div className="flex space-x-2 mr-4">
                  <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 transition-colors cursor-pointer"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-400 transition-colors cursor-pointer"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 transition-colors cursor-pointer"></div>
                </div>
                <div className="text-blue-300 text-sm font-mono flex-1 text-center">
                  portfolio-terminal - bash
                </div>
                <div className="w-8"></div>
              </div>

              {/* Terminal Content */}
              <div ref={terminalContentRef} className="terminal-content p-4 flex-1 min-h-0 overflow-y-auto font-mono text-green-100">
                <AnimatePresence>
                  {terminalContent.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`mb-1 ${item.type === 'command' ? 'text-blue-300' : 'text-green-100'}`}
                    >
                      {item.type === 'command' ? (
                        <div className="flex">
                          <span className="text-purple-400 mr-2">{'>'}</span>
                          {item.content}
                        </div>
                      ) : (
                        <div>{item.content}</div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={terminalEndRef} />
              </div>

              {/* Terminal Input */}
              <form
                onSubmit={handleCommand}
                className="px-4 py-3 bg-gray-800/50 border-t border-blue-600/30 flex items-center"
                onClick={() => inputRef.current?.focus()}
              >
                <span className="text-purple-400 mr-2">{'@Input>'}</span>
                <input
                  ref={inputRef}
                  aria-label="Terminal command"
                  onKeyDown={handleKeyDown}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="bg-transparent border-none outline-none text-green-100 w-full font-mono caret-blue-400"

                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                />
                {isFocused && (
                  <motion.span
                    className="ml-1 text-blue-400"
                    animate={{ opacity: [0, 1, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    ▋
                  </motion.span>
                )}
              </form>

              {/* Terminal Footer */}
              <div className="px-4 py-2 bg-gray-800/30 text-xs text-blue-300 flex justify-between items-center">
                <div className="flex items-center">
                  <FaTerminal className="mr-2" />
                  <span>Interactive Portfolio Terminal</span>
                </div>
                <div className="flex space-x-4">
                  <a aria-label="GitHub" href="https://github.com/harshitSingh1" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                    <FaGithub className="text-lg" />
                  </a>
                  <a aria-label="LinkedIn" href="https://linkedin.com/in/harshit-singh-06834221b" target="_blank" rel="noopener noreferrer" className="hover:text-accent transition-colors">
                    <FaLinkedin className="text-lg" />
                  </a>
                  <a aria-label="Email" href="mailto:sharshitsingh007@gmail.com" className="hover:text-accent transition-colors">
                    <FaEnvelope className="text-lg" />
                  </a>
                </div>
              </div>
            </div>
  )
}
export default Terminal
