# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-17

### Added

- First version of the Greenchoice integration, created from the Gladys JavaScript template.
- Greenchoice cloud client (variable and dynamic contracts, Netherlands): daily electricity and gas meters, refreshed at the user's interval.
- Scene triggers `price_changed` and `sync_failed`, scene action `refresh_data`, dashboard widget `greenchoice_overview`, and a "Test the connection" button.
- Manifest texts and documentation in English, French, German and Spanish; `countries: ["NL"]`, `transports: ["cloud"]`.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1).

### Removed

- The template's demonstration devices (weather station, light, plug, switch, motion sensor, camera) and the Open-Meteo example.

[Unreleased]: https://github.com/gboulvin/gladys-greenchoice/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-greenchoice/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-greenchoice/releases/tag/v1.1.0
