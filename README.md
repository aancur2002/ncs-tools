<p align="center"><img src="branding/ncs-logo-full-256.png" alt="Next Core System" width="200"></p>

# NCS Tools — Web KVM Controller

Browser-based KVM controller for **NCS Tools** hardware by [NextCore](https://nextcore.com.np/ncs-tools).
Control a computer's keyboard and mouse and see its screen from Chrome or Edge, with nothing to install.

## Hardware

- RP2040 (Raspberry Pi Pico) board: USB to the target computer (shows up as a standard keyboard and mouse,
  works in BIOS/UEFI).
- USB-TTL adapter (CH340, FT232R or CP210x) from the controlling computer to the RP2040's UART.
- HDMI capture dongle for the target computer's screen.

The serial protocol is CH9329-compatible (57600 baud, 8N1).

## Use

Open the published page in Chrome or Edge (Web Serial needs HTTPS), connect the capture dongle,
then click to select the serial adapter.

## Build

Requires Node.js 24+.

```bash
corepack enable
pnpm install --filter "@nanokvm/browser..."
pnpm --filter @nanokvm/browser build
```

The static site is written to `apps/browser/dist/`. Upload the contents of that folder to any HTTPS web host.

## License and credits

This project is a modified version of [NanoKVM-USB](https://github.com/sipeed/NanoKVM-USB) by Sipeed,
and like the original it is licensed under the **GNU General Public License v3.0** (see `LICENSE`).
NCS Tools is not affiliated with or endorsed by Sipeed.
