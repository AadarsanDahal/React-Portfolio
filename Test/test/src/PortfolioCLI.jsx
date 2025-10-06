import React, { useState, useRef, useEffect } from "react";

// Simulated file system.
const fileSystem = {
  "/": {
    type: "dir",
    children: {
      aboutme: {
        type: "dir",
        children: {
          "info.txt": {
            type: "file",
            content: "Hi! I am Aadarsan Dahal, a passionate developer...",
          },
          "bio.txt": {
            type: "file",
            content:
              "Passionate full-stack developer with experience in modern web technologies.\nI love creating innovative solutions and learning new technologies.",
          },
        },
      },
      skills: {
        type: "dir",
        children: {
          "technical.txt": {
            type: "file",
            content:
              "JavaScript, React, Node.js, Python, HTML, CSS, Git, MongoDB, Express.js",
          },
          "soft.txt": {
            type: "file",
            content:
              "Problem Solving, Team Collaboration, Communication, Leadership, Project Management",
          },
        },
      },
      projects: {
        type: "dir",
        children: {
          "web.txt": {
            type: "file",
            content:
              "Portfolio Website - React.js personal portfolio\nE-commerce App - Full stack web application\nTask Manager - CRUD application with Node.js backend",
          },
          "mobile.txt": {
            type: "file",
            content: "React Native todo app\nFlutter weather application",
          },
        },
      },
      contacts: {
        type: "dir",
        children: {
          "email.txt": {
            type: "file",
            content: "Email: aadarsan@email.com",
          },
          "social.txt": {
            type: "file",
            content:
              "LinkedIn: linkedin.com/in/aadarsan\nGitHub: github.com/aadarsan\nTwitter: @aadarsan",
          },
        },
      },
    },
  },
};

function getDir(path) {
  const parts = path.split("/").filter(Boolean);
  let node = fileSystem["/"];
  for (let p of parts) {
    if (node.children && node.children[p]) {
      node = node.children[p];
    } else {
      return null;
    }
  }
  return node;
}

function resolvePath(currentPath, relativePath) {
  if (relativePath === "..") {
    if (currentPath === "/") return "/";
    const parts = currentPath.split("/").filter(Boolean);
    parts.pop();
    return "/" + parts.join("/");
  }
  if (relativePath.startsWith("/")) {
    return relativePath;
  }
  if (currentPath === "/") {
    return "/" + relativePath;
  }
  return currentPath + "/" + relativePath;
}

// Helper for prompt
function getPrompt(path) {
  // Convert "/" to "~", otherwise show relative path
  const home = "~";
  let rel = path === "/" ? home : home + path;
  return `aadarsan@portfolio:${rel}$`;
}

const welcomeMessage =
  "Welcome to Aadarsan's portfolio terminal! Type '--help' to get started.";

const commands = {
  ls: (state) => {
    const dir = getDir(state.path);
    if (dir && dir.type === "dir") {
      const items = Object.entries(dir.children).map(([name, node]) => {
        return node.type === "dir" ? `${name}/` : name;
      });
      return items.join("   ");
    }
    return "No such directory";
  },
  clear: (state, setLines) => {
    setLines([welcomeMessage]);
    return null;
  },
  cd: (state, setState, args) => {
    if (args.length === 0) return "Usage: cd <directory>";
    const nextPath = resolvePath(state.path, args[0]);
    const node = getDir(nextPath);
    if (node && node.type === "dir") {
      setState((prev) => ({ ...prev, path: nextPath }));
      return null;
    }
    return `cd: no such file or directory: ${args[0]}`;
  },
  "cd..": (state, setState) => {
    const nextPath = resolvePath(state.path, "..");
    setState((prev) => ({ ...prev, path: nextPath }));
    return null;
  },
  cat: (state, setState, args) => {
    if (args.length === 0) return "Usage: cat <filename>";
    const filePath = resolvePath(state.path, args[0]);
    const dir = getDir(state.path);
    if (dir && dir.children && dir.children[args[0]]) {
      const file = dir.children[args[0]];
      if (file.type === "file") {
        return file.content;
      } else {
        return `cat: ${args[0]}: Is a directory`;
      }
    }
    return `cat: ${args[0]}: No such file or directory`;
  },
  pwd: (state) => {
    return state.path;
  },
  "--help": () =>
    "Available commands:\n  ls          - list directory contents\n  cd <dir>    - change directory\n  cd..        - go to parent directory\n  cat <file>  - display file contents\n  pwd         - show current directory\n  clear       - clear terminal\n  --help      - show this help message\n\nNavigation:\n  Use 'cd aboutme' to go to about me section\n  Use 'cd contacts' to go to contacts section\n  Use 'cd skills' to go to skills section\n  Use 'cd projects' to go to projects section",
};

export default function PortfolioCLI() {
  const [lines, setLines] = useState([welcomeMessage]);
  const [input, setInput] = useState("");
  const [state, setState] = useState({ path: "/" });

  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current && inputRef.current.focus();
  }, [lines]);

  const handleCommand = (cmdLine) => {
    let [cmd, ...args] = cmdLine.trim().split(/\s+/);
    if (!cmd) return;
    let fn = commands[cmd];
    let output = null;

    if (fn) {
      if (cmd === "ls" || cmd === "pwd" || cmd === "--help") {
        output = fn(state, setState, args);
      } else if (cmd === "clear") {
        fn(state, setLines, args); // replaces all lines with welcome
        return;
      } else if (cmd === "cd" || cmd === "cd.." || cmd === "cat") {
        output = fn(state, setState, args);
      }
    } else {
      output = `Command not found: ${cmd}. Type '--help' for available commands.`;
    }
    setLines((prev) => [
      ...prev,
      `${getPrompt(state.path)} ${cmdLine}`,
      ...(output ? [output] : []),
    ]);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleCommand(input);
      setInput("");
    }
  };

  return (
    <div
      style={{
        background: "#1e1e1e",
        color: "#c5c8c6",
        fontFamily: "monospace",
        padding: "20px",
        borderRadius: "8px",
        minHeight: "400px",
        width: "100%",
        maxWidth: "700px",
        margin: "0 auto",
        boxShadow: "0 0 8px #0007",
      }}
      onClick={() => inputRef.current && inputRef.current.focus()}
    >
      {lines.map((line, idx) => (
        <div key={idx} style={{ whiteSpace: "pre-wrap" }}>
          {line}
        </div>
      ))}
      <div style={{ display: "flex" }}>
        <span style={{ color: "#8abeb7" }}>{getPrompt(state.path)} </span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            background: "transparent",
            border: "none",
            color: "#c5c8c6",
            outline: "none",
            flex: 1,
            fontFamily: "inherit",
            fontSize: "inherit",
          }}
          autoFocus
        />
      </div>
    </div>
  );
}
