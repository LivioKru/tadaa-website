# Integrationen

Stand: was produktiv läuft, was vorbereitet ist und was eine Freigabe braucht.

## Läuft

| Integration | Wo | Hinweise |
|---|---|---|
| Anfrageformular → Cloudflare KV | `functions/api/anfrage.ts`, Binding `INQUIRIES` | Gratis-Plan von Cloudflare. Anfragen bleiben in KV, bis tadaa! OS sie abholt. |
| Abholen durch tadaa! OS | `functions/api/os/anfragen.ts`, Secret `OS_SYNC_TOKEN` | Bearer-Token, konstante Vergleichszeit, `noindex`. |
| Webhook (optional) | `INQUIRY_WEBHOOK_URL`, `INQUIRY_WEBHOOK_SECRET` | HMAC-SHA256 im Header `X-Tadaa-Signature`. Z. B. für eine E-Mail-Benachrichtigung. |

## Vorbereitet, braucht deine Freigabe

| Integration | Was es braucht | Kosten |
|---|---|---|
| E-Mail-Benachrichtigung bei neuer Anfrage | E-Mail-Dienst (z. B. Postmark, Resend) als Webhook-Ziel, Domain-Verifizierung | meist gratis bis kleines Volumen |
| Online-Zahlung | Konto bei einem Zahlungsanbieter (z. B. Stripe, Payrexx, TWINT über Payrexx), Variable `PAYMENT_PROVIDER` | Gebühr pro Transaktion |
| Gmail-Anbindung in tadaa! OS | Google-Cloud-Projekt mit OAuth-Zustimmung, nur Lesen und Entwürfe | gratis |
| .ch-Domain | Registrar (z. B. Infomaniak, Hostpoint) oder Cloudflare Registrar, dann in Pages verbinden | ca. CHF 10–20 pro Jahr |

Bewusst nicht vorhanden: Tracking, Cookie-Banner (keine Cookies), Zahlungs-Simulation.
