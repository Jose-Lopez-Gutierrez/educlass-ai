# Hardware del sistema

## Servidor
- **Equipo**: HP Compaq Pro 6300 SFF, placa base HP 339A
- **BIOS**: Legacy (MBR), NO UEFI
- **CPU**: Intel Xeon E3-1200 v2 / 3rd Gen Core, 4 cores
- **RAM**: 12GB DDR3 1600 MT/s (PC3-12800)
  - DIMM2: 4GB Samsung (original)
  - DIMM3: 8GB (04CB - marca genérica)
  - DIMM4: vacío, DIMM1: vacío
- **Disco**: ADATA SP600 256GB SSD, SMART PASSED, ~30000h, 32°C
- **GPU**: Intel HD Graphics (i915) — única en uso
  - ⚠️ NVIDIA dedicada deshabilitada: firmware PCIe colapsando (ID 10de:1f99 GTX 1650)
  - Se detecta intermitentemente como "Oxford UART" (1415:c208)
- **Red**: WiFi USB Realtek rtw88_8822bu (192.168.11.203) + Tailscale (100.111.129.27)

## Servicios activos
| Servicio | Puerto | Unit |
|----------|--------|------|
| Apache | 80 | apache2.service |
| WhatsApp Bot | 3001 | educlass-wa.service |
| opencode line | 3002 | educlass-oc-line.service |
| opencode server | 127.0.0.1:4097 | educlass-oc-server.service |
| MariaDB | 3306 | mariadb.service |
| cloudflared | — | cloudflared.service |

## Deshabilitados (masked)
- bluetooth.service, blueman-mechanism.service
- gpu-manager.service, casper.service
- Módulos kernel: nvidia*, nouveau, bluetooth*, btusb, etc.
