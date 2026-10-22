# skillXchange – Agent-Skills für Claude Code

Stand: Oktober 2026. Diese Datei hält fest, welche Agent-Skills im Projekt verwendet werden und wie sie auf einem anderen PC verfügbar werden.

Agent-Skills sind Anleitungen für den KI-Assistenten (Claude Code). Sie werden **nicht** mit der Website ausgeliefert und haben keinen Einfluss auf Bundle-Grösse oder Ladezeit.

## Installierte Skills

| Skill | Quelle | Wofür |
|---|---|---|
| `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | Design-Audit und -Überarbeitung: `audit`, `critique`, `polish`, `layout`, `typeset`, `quieter`, `bolder` usw. |
| `make-interfaces-feel-better` | [jakubkrehel/make-interfaces-feel-better](https://github.com/jakubkrehel/make-interfaces-feel-better) | Detail-Feinschliff: Klickflächen, Schatten, verschachtelte Radien, Übergänge, Icon-Strichstärken |
| `redesign-existing-projects` | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | Bestehende Seiten auf ein hochwertigeres Niveau heben, generische KI-Muster erkennen |

Die Skills liegen versioniert im Repository unter `.claude/skills/` (Kopien, keine Symlinks). Die Quellen und Prüfsummen stehen in `skills-lock.json`.

## Auf einem anderen PC

1. Repository klonen oder `git pull` ausführen.
2. Claude Code im Projektordner starten (bzw. eine neue Session öffnen). Die Skills in `.claude/skills/` werden automatisch erkannt und erscheinen in der Skill-Liste.

Es ist nichts weiter zu installieren. Aufrufen lassen sie sich z. B. mit `/impeccable audit client/src/pages/LandingPage.jsx` oder einfach durch eine Bitte wie «mach einen Design-Audit der Startseite».

## Skills fehlen oder sollen neu installiert werden

Aus dem Projektordner (Node.js nötig):

```bash
npx skills add pbakaus/impeccable -a claude-code --copy -y
npx skills add jakubkrehel/make-interfaces-feel-better -a claude-code --copy -y
npx skills add Leonxlnx/taste-skill -s redesign-existing-projects -a claude-code --copy -y
```

`--copy` legt echte Dateien statt Symlinks an; Symlinks funktionieren unter Windows und in Git nicht zuverlässig.

Alternativ stellt `npx skills experimental_install` alle Skills aus `skills-lock.json` wieder her. Der Befehl ist im `skills`-CLI noch als experimentell markiert.

## Skills aktualisieren

```bash
npx skills update -p
```

Danach die Änderungen unter `.claude/skills/` mit `git diff` durchsehen, bevor sie committet werden. Skills laufen mit den vollen Rechten des Assistenten.

## Hinweis zu impeccable

impeccable bringt ein Hilfsprogramm mit (`.claude/skills/impeccable/scripts/impeccable`), das beim ersten Aufruf eine Programmdatei von den GitHub-Releases des Projekts herunterlädt und per SHA-256 prüft. Im Auto-Modus blockiert Claude Code diesen Schritt (Code aus externer Quelle). Der Skill funktioniert trotzdem: Claude liest den Projektkontext dann direkt aus den Dateien. Wer die automatischen Design-Prüfregeln nutzen will, muss den Aufruf einmal ausdrücklich erlauben.

## Geprüft und bewusst nicht übernommen

| Repository | Grund |
|---|---|
| [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | 3D passt nicht zum warmen, lokalen Stil; mehrere hundert KB three.js; Version 9 braucht React 19 |
| [ruucm/shadergradient](https://github.com/ruucm/shadergradient) | WebGL-Verläufe brauchen three.js und react-three-fiber; die CSS-Farbflächen im Hero erreichen fast dasselbe |
| [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react) | Kühler Apple-Look passt nicht zu Creme/Salbei; Lichtbrechung fehlt in Safari und Firefox |
| [Jakubantalik/transitions.dev](https://github.com/Jakubantalik/transitions.dev) | Nicht installiert, aber als Nachschlagewerk für CSS-Übergänge (Dashboard, Modals) brauchbar |
| [greensock/gsap-skills](https://github.com/greensock/gsap-skills) | Erst sinnvoll, wenn GSAP selbst eingesetzt wird (z. B. Scroll-Animationen); heute reicht CSS |
