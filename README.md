# RDLT Modelling Tool

A browser-based workspace for creating, editing, importing, and analyzing RDLT models. The project provides a visual drawing canvas and a set of model-analysis tools for exploring RDLT behavior and properties.

## Features

- Create RDLT models with entity, boundary, and controller components
- Add and configure arcs and reset-bound subsystem centers
- Import and export RDLT text files
- Save models locally in the browser
- Extract and simulate activities
- Generate expanded vertex simplifications
- Run model verifications, including:
  - Points of interest
  - Free choiceness
  - Well-handledness
  - Notions of soundness
    - Classical soundness
    - Weak soundness
    - Relaxed soundness
    - Easy soundness
    - Lazy soundness
    - k<sup>max</sup>-soundness
  - Separability
  - Impedance-freeness
  - Reset-safeness
- Convert RDLT models to Petri Net representations

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer
- A modern web browser
- Internet access on first use if the Font Awesome stylesheet is not already cached

## Run Locally

The project uses JavaScript ES Modules (`.mjs`) and must be served over HTTP. Do not open `index.html` directly with a `file:///` URL.

1. Clone the repository and open a terminal in its root folder:

```bash
git clone https://github.com/JKIniego/rdlt-main-tool.git
cd rdlt-main-tool
```

2. Start a local static web server:

```bash
npx serve
```

To explicitly use port 3000:

```bash
npx serve -l 3000
```

3. Open the address printed by `serve` in a browser. The default address is:

```text
http://localhost:3000
```

## Project Structure

- `index.html` - application entry point and main workspace markup
- `script/` - application logic, model entities, managers, renderers, and analysis services
- `templates/` - subworkspace and model context templates
- `styles/` - application layout, drawing, panel, and widget styles
- `assets/` - icons and component templates

## Stop the Server

Press `Ctrl+C` in the terminal running `npx serve`.
