![ACR Setups Logo](docs/images/acr-setups-logo.png)

# ACR Setups

**A dedicated setup-sharing platform for Assetto Corsa Rally.**

ACR Setups is a web application designed to make discovering, creating, managing, and sharing vehicle setups for Assetto Corsa Rally easier.

Built around the game's vehicle configuration system, it provides a structured and intuitive environment for rally enthusiasts to explore different setups, fine-tune their configurations, and share their work with the community.


## Overview

Finding the right vehicle setup can make a significant difference in rallying. Different vehicles, locations, and surface conditions call for different configurations, and keeping track of those adjustments can quickly become difficult.

ACR Setups aims to simplify that process by bringing setups together in one place.

Whether you're looking for a configuration suited to a particular stage or experimenting with your own tuning preferences, ACR Setups provides the tools to explore and manage vehicle setups through a dedicated, vehicle-aware editor.


## Screenshots

### Discover setups

Browse and search through published setups, making it easier to find configurations suited to your vehicle and driving conditions.

![ACR Setups - Setup Search](docs/images/setup-search.png)

### Configure your vehicle

Create and edit setups through a dedicated editor, with vehicle-specific settings presented in an organized and intuitive interface.

![ACR Setups - Setup Editor](docs/images/setup-editor.png)


## Features

### Setup discovery and sharing
- Browse and search published vehicle setups.
- Explore setup configurations and their descriptions.
- Access individual setup pages through shareable links.
- Discover configurations created by other players.

### Dedicated setup editor
- Create, update, and manage your own setups.
- Work with structured, vehicle-specific configuration settings.
- Configure setups according to the supported options of each vehicle.
- Organize setup information through titles and descriptions.

### Surface and location awareness
- Associate setups with specific rally locations.
- Account for different surface types and conditions.
- Handle vehicle-specific configuration options and supported tire compounds.

### Game-version compatibility
- Keep setup definitions aligned with the game's configuration data.
- Detect changes introduced by game updates.
- Identify setups that may require revisions following configuration changes.
- Highlight affected settings to make reviewing and updating existing setups easier.


## Technology

ACR Setups is built using a modern web development stack:

| Technology | Purpose |
|---|---|
| PHP & Laravel | Backend application and API |
| MongoDB | Data persistence |
| React | User interface |
| TypeScript | Type-safe frontend development |
| Inertia.js | Communication between Laravel and React |
| Tailwind CSS | Interface styling |
| Docker | Development environment and containerization |


## Project Philosophy

ACR Setups is an independent personal project developed with a focus on usability, maintainability, and accurate representation of Assetto Corsa Rally's vehicle setup system.

Rather than relying on generic configuration forms, the application is designed around the actual settings and constraints supported by the game. This allows vehicle configurations to be represented consistently while providing an interface tailored to the needs of players.

The project is continuously refined as the game evolves, with particular attention to maintaining setup compatibility across game versions.


## License

**All Rights Reserved.**

ACR Setups is proprietary software. Its source code is publicly available for inspection and educational reference purposes, but no general permission is granted to copy, modify, redistribute, or commercially exploit the software.

Any use beyond the permissions expressly granted by the copyright holder requires prior written authorization.

See the [LICENSE](LICENSE) file for additional information.

---

*ACR Setups is an independent community project and is not affiliated with or endorsed by the developers or publishers of Assetto Corsa Rally.*
