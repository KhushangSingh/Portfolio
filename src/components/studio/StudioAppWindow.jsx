import { useId, useState } from 'react';
import MacAppIcon from './MacAppIcon';
import { designBoards, sampleDrafts, studioPlaylists, workspaceFiles, workspaceNotes } from './monitorApps';
import './studioMonitor.css';

function SpotifyPreview() {
  const [index, setIndex] = useState(0);
  const shelf = studioPlaylists[index];
  return (
    <div className="workshop-app workshop-playlists">
      <aside className="workshop-library">
        <h2>Your library</h2>
        <nav className="workshop-playlist-tabs" aria-label="Playlists">
          {studioPlaylists.map((list, i) => (
            <button key={list.name} type="button" aria-pressed={i === index}
              style={{ '--playlist-accent': list.color }} onClick={() => setIndex(i)}>
              <span className="workshop-playlist-art" aria-hidden="true" />
              <span className="workshop-playlist-meta"><strong>{list.name}</strong><small>{list.genre}</small></span>
            </button>
          ))}
        </nav>
      </aside>
      <section className="workshop-track-list" style={{ '--playlist-accent': shelf.color }}>
        <header className="workshop-playlist-heading">
          <span className="workshop-playlist-art" aria-hidden="true" />
          <div>
            <p className="workshop-label">{shelf.genre} playlist</p>
            <h2>{shelf.name}</h2>
            <p className="workshop-playlist-count">{shelf.tracks.length} tracks</p>
          </div>
        </header>
        <div className="workshop-track-table">
          <h3>Tracks</h3>
          <ol>
            {shelf.tracks.map(([title, artist]) => (
              <li key={title}><strong>{title}</strong><span>{artist}</span></li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

function FigmaPreview() {
  const [project, setProject] = useState(0);
  const [frame, setFrame] = useState(0);
  const board = designBoards[project];
  const [label, source] = board.frames[frame];
  return (
    <div className="workshop-app workshop-designs">
      <nav className="workshop-tabs workshop-project-tabs" aria-label="Project files">
        {designBoards.map((item, i) => (
          <button type="button" key={item.name} aria-pressed={i === project}
            onClick={() => { setProject(i); setFrame(0); }}>{item.name}</button>
        ))}
      </nav>
      <div className="workshop-canvas">
        <aside className="workshop-frame-list" aria-label="Frames">
          <h2>Frames</h2>
          {board.frames.map(([name], i) => (
            <button type="button" key={name} aria-pressed={i === frame} onClick={() => setFrame(i)}>
              {name}
            </button>
          ))}
        </aside>
        <div className="workshop-artboard">
          <figure>
            <figcaption>{label}</figcaption>
            <img src={source} alt={`${board.name} ${label}`} />
          </figure>
        </div>
        <aside className="workshop-inspector" aria-label="Design properties">
          <h2>Design</h2>
          <dl>
            <div><dt>File</dt><dd>{board.name}</dd></div>
            <div><dt>Project focus</dt><dd>{board.kind}</dd></div>
            <div><dt>Selected frame</dt><dd>{label}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  );
}

const prompts = [
  { label: 'Plan the next change', text: 'Map the interaction first. Then update the view, test it at desktop and phone widths and review any motion settings.' },
  { label: 'Explain this file', text: 'The file preview shows the selected project’s structure or design flow. The sidebar switches projects and files.' },
  { label: 'Review this workspace', text: 'Check the loaded project images, verify window controls and confirm the keyboard shortcuts before sharing the demo.' },
];
const terminalCommands = {
  help: 'Available commands: help, pwd, ls, status, clear',
  pwd: '/studio/portfolio',
  ls: 'Portfolio/  OtakuCircle/  ClanForge/  Ledgerly/',
  status: 'Local preview ready. No commands have been run on your device.',
};

function TerminalPreview() {
  const commandId = useId();
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState([]);
  function submit(event) {
    event.preventDefault();
    const input = command.trim();
    if (!input) return;
    setHistory((entries) => input === 'clear' ? [] : [...entries.slice(-19), [input, Object.hasOwn(terminalCommands, input) ? terminalCommands[input] : 'Command unavailable in this preview. Type help for the list.']]);
    setCommand('');
  }
  return (
    <section className="workshop-terminal" aria-label="Sample terminal">
      <p>Studio shell · simulated</p>
      <div className="workshop-terminal-output" aria-live="polite">
        {history.length === 0 && <div>Type help to see available commands.</div>}
        {history.map(([input, output], index) => <div key={index}><strong>$ {input}</strong><div>{output}</div></div>)}
      </div>
      <form onSubmit={submit}>
        <label htmlFor={commandId}>$</label>
        <input id={commandId} value={command} onChange={(event) => setCommand(event.target.value)}
          placeholder="Enter a command" autoComplete="off" spellCheck={false} />
        <button type="submit">Run</button>
      </form>
    </section>
  );
}

function GravityPreview() {
  const [file, setFile] = useState(0);
  const [assistant, setAssistant] = useState(0);
  const [panel, setPanel] = useState('assistant');
  const entry = workspaceFiles[file];
  return (
    <div className="workshop-app workshop-editor">
      <header className="workshop-editor-header">
        <h2>{entry.project} workspace</h2>
        <div className="workshop-tabs workshop-tool-tabs" aria-label="Developer tools">
          <button type="button" aria-pressed={panel === 'assistant'} onClick={() => setPanel('assistant')}>Assistant</button>
          <button type="button" aria-pressed={panel === 'terminal'} onClick={() => setPanel('terminal')}>Terminal</button>
        </div>
      </header>
      <div className="workshop-code-layout" data-panel={panel}>
        <aside className="workshop-file-rail" aria-label="Project files">
          <h3>Explorer</h3>
          {workspaceFiles.map((item, index) => (
            <button type="button" key={item.name} aria-pressed={index === file} onClick={() => setFile(index)}>
              <small>{item.project}</small>{item.name.split('/').at(-1)}
            </button>
          ))}
        </aside>
        <section className="workshop-code-source" aria-label="File preview">
          <h3>{entry.name.split('/').at(-1)} <span>{entry.language}</span></h3>
          <pre>{entry.content}</pre>
        </section>
        {panel === 'assistant' && (
          <section className="workshop-assistant">
            <h3>Agent preview</h3>
            <p className="workshop-agent-answer" aria-live="polite">{prompts[assistant].text}</p>
            <div className="workshop-tabs">
              {prompts.map((prompt, index) => <button type="button" key={prompt.label} aria-pressed={assistant === index}
                onClick={() => setAssistant(index)}>{prompt.label}</button>)}
            </div>
          </section>
        )}
        {panel === 'terminal' && <TerminalPreview />}
      </div>
    </div>
  );
}

function FilePreview({ isTrash, restored, onRestore, openApp }) {
  const [selected, setSelected] = useState(null);
  const files = sampleDrafts.filter((file) => restored.includes(file.name) !== isTrash);
  const preview = files.find((file) => file.name === selected);
  return (
    <div className="workshop-app workshop-files">
      {!isTrash && (
        <aside className="workshop-file-shortcuts" aria-label="Open workspace">
          <h2>Favorites</h2>
          <button type="button" onClick={() => openApp('figma')}>Design boards</button>
          <button type="button" onClick={() => openApp('antigravity')}>Code workspace</button>
          <button type="button" onClick={() => openApp('notes')}>Project notes</button>
        </aside>
      )}
      <section className="workshop-draft-list">
        <h2>{isTrash ? 'Deleted drafts' : 'Restored drafts'}</h2>
        {files.length > 0 ? (
          <div className="workshop-file-list">
            <div className="workshop-file-columns" aria-hidden="true"><span>Name</span><span>Kind</span></div>
            {files.map((file) => (
              <button type="button" key={file.name} aria-pressed={file.name === selected} onClick={() => setSelected(file.name)}>
                <strong>{file.name}</strong><span>{file.type}</span>
              </button>
            ))}
          </div>
        ) : <p>{isTrash ? 'There are no drafts left in Trash.' : 'Drafts restored from Trash appear here.'}</p>}
        {preview && <div className="workshop-file-detail">
          <p>{preview.detail}</p>
          {isTrash && <button type="button" className="workshop-action" onClick={() => onRestore(preview.name)}>Restore draft</button>}
        </div>}
      </section>
    </div>
  );
}

function NotesPreview() {
  const [index, setIndex] = useState(0);
  return (
    <div className="workshop-app workshop-notes">
      <aside className="workshop-note-list">
        <h2>Studio notes</h2>
        {workspaceNotes.map((note, i) => <button type="button" key={note.title}
          aria-pressed={i === index} onClick={() => setIndex(i)}>{note.title}</button>)}
      </aside>
      <article><h2>{workspaceNotes[index].title}</h2><p>{workspaceNotes[index].text}</p></article>
    </div>
  );
}

function renderApp(id, shared) {
  switch (id) {
    case 'spotify': return <SpotifyPreview />;
    case 'figma': return <FigmaPreview />;
    case 'antigravity': return <GravityPreview />;
    case 'terminal': return <TerminalPreview />;
    case 'notes': return <NotesPreview />;
    default: return <FilePreview {...shared} isTrash={id === 'trash'} />;
  }
}

export default function StudioAppWindow({ app, hidden, zIndex, maximized, onFocus, onClose, onMinimize, onMaximize, ...shared }) {
  return (
    <section className="workshop-window" hidden={hidden} data-app={app.id} data-maximized={maximized || undefined}
      style={{ zIndex }} aria-label={`${app.name} window`} onPointerDown={onFocus}>
      <header className="workshop-window-bar">
        <MacAppIcon name={app.id} className="workshop-window-icon" />
        <strong>{app.name}</strong>
        <div className="workshop-window-controls">
          <button type="button" onClick={onMinimize} aria-label={`Minimize ${app.name}`}>−</button>
          <button type="button" onClick={onMaximize} aria-label={`Maximize ${app.name}`}>↗</button>
          <button type="button" onClick={onClose} aria-label={`Close ${app.name}`}>×</button>
        </div>
      </header>
      <div className="workshop-window-body" data-lenis-prevent>
        {renderApp(app.id, shared)}
      </div>
    </section>
  );
}
