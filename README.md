# SCADA Flow

Card Lovelace pentru Home Assistant, cu editor vizual pentru scheme energetice. Include un model de pornire cu MPPT, rețea, baterie, invertor, locuință, mașină, priză, electrocasnice, camere și poartă.

## Instalare prin HACS

1. În Home Assistant deschide HACS și meniul cu trei puncte.
2. Alege **Custom repositories** și introdu `https://github.com/daniel-fedeles/scada-flow-card`.
3. La categorie alege **Dashboard** (în unele versiuni apare ca **Plugin**), apoi adaugă și descarcă SCADA Flow.
4. Reîncarcă interfața Home Assistant. Verifică în resursele dashboardului că `scada-flow-card.js` este înregistrat ca **JavaScript module** dacă HACS nu îl înregistrează automat.
5. Într-un dashboard, alege **Edit dashboard → Add card → SCADA Flow**.

Repository-ul se poate adăuga ca repository personalizat. Includerea în lista implicită HACS necesită o propunere și aprobarea proiectului HACS.

## Editor

- Alege un element și schimbă tipul, numele, entitatea, culoarea sau dimensiunile.
- Trage elementele în previzualizare pentru a le poziționa pe grilă. Poți introduce și coordonate.
- Adaugă și șterge elemente și conexiuni.
- Pentru fiecare conexiune selectează sursa, destinația și senzorul care indică fluxul. Fluxul se animă când valoarea absolută depășește pragul, sau când un binary_sensor este `on`. Poți inversa direcția. Valorile negative inversează sensul automat.
- Pentru camere selectează entități `camera.*`. Redarea depinde de integrarea camerei și suportul browserului.
- Pentru baterie, un senzor în procente umple cele 20 de segmente.
- Pentru poartă poți activa explicit comenzile și selecta un `cover.*` pentru accesul pietonal. Sunt oferite numai acțiunile suportate de entitate. Comenzile cer confirmare.
- Opțiunea de încadrare limitează înălțimea schemei. Pozițiile se scalează proporțional cu lățimea disponibilă.
- Secțiunea JSON permite importul și exportul configurației.

Modelul nu conține entități reale. Asociază senzorii proprii în editor. Conexiunile neasociate nu se animează. Pragul folosește unitatea brută a senzorului, de exemplu 100 pentru 100 W sau 0,1 pentru 0,1 kW. Datele indisponibile sunt afișate cu „—”.

## Exemplu minimal

```yaml
type: custom:scada-flow-card
title: Energie
width: 500
height: 220
fit: true
nodes:
  - id: solar
    type: solar
    label: Panouri
    entity: sensor.putere_panouri
    x: 20
    y: 50
    w: 150
    h: 100
  - id: home
    type: home
    label: Locuință
    entity: sensor.consum_locuinta
    x: 320
    y: 50
    w: 150
    h: 100
edges:
  - id: flux
    from: solar
    to: home
    entity: sensor.putere_panouri
    threshold: 0
```

## Limitări și siguranță

Cardul generează SVG în browser și nu necesită server extern, token separat sau modificarea manuală a SVG. Folosește autentificarea și permisiunile Home Assistant. Valorile și disponibilitatea provin din entitățile selectate. O confirmare a unei comenzi de poartă nu dovedește poziția fizică. Verifică integrarea dacă starea raportată nu corespunde poziției reale.

Traseele conexiunilor sunt calculate automat între centrele laturilor și pot traversa alte conexiuni. Editorul permite repoziționarea elementelor. Filele de istoric, diagnostic și alte carduri ale unui dashboard existent se configurează separat în Home Assistant. Modulul creează un card, nu un dashboard complet cu file.

## Dezvoltare

Fișierul JavaScript este autonom și nu necesită compilare. Verificare locală cu Node.js 18 sau mai nou

```sh
node --check scada-flow-card.js
node tests/smoke.cjs
```

Documentație de referință [HACS Dashboard](https://hacs.xyz/docs/publish/plugin/) și [Home Assistant custom cards](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card/).
