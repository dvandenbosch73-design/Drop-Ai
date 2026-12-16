# Hoe het team samenwerkt

Beschrijft hoe werk binnenkomt, wie het doet, en hoe resultaten terugkomen. De teamleider (`agent-lead`) is het enige aanspreekpunt van de eigenaar.

## De lus: context → actie → resultaat

Elke taak loopt in drie stappen:

1. **Context verzamelen** — de teamleider leest de huidige stand (teamstatus, relevante bestanden, beschikbare vaardigheden). Voor alles wat niet triviaal is, stuurt hij een lid op een **read-only** opdracht uit en werkt hij verder met die bevindingen.
2. **Uitvoeren** — één kleine opdracht per keer: wat er moet veranderen, waar, en wat de eigenaar straks ziet. Een opdracht is kort; een lange spec gaat in een bestand en de opdracht noemt het pad.
3. **Resultaat bekijken** — het lid rapporteert in een paar regels. Volledig klaar: door. Niet klaar: één vervolgopdracht voor precies wat er nog mist. Ziet de eigenaar het resultaat, dan controleert de teamleider het zelf even.

## Capaciteit en volgorde

- **Eén schrijvende opdracht tegelijk** voor het hele team. Taken die bestanden of code wijzigen gaan dus na elkaar, nooit tegelijk.
- **Maximaal drie read-only opdrachten** mogen naast een schrijvende opdracht lopen. Dat is de enige vorm van parallel werk.
- **Eén opdracht per lid tegelijk.**
- De teamleider deelt nooit meerdere schrijvende opdrachten in één keer uit; hij wacht op het rapport en pakt dan de volgende uit de huidige focus.

## Hoe er gecommuniceerd wordt

- Leden zien het gesprek met de eigenaar **niet**. Ze werken in een eigen sessie met toegang tot de gedeelde map en rapporteren terug aan de teamleider.
- Rapporten komen als bericht terug bij de teamleider; die vertaalt ze naar één update voor de eigenaar: wat gedaan is, wat gecontroleerd is, wat er nu komt.
- **Leden publiceren nooit de site.** Dat doet de teamleider.
- **Leden kopen niets, sluiten geen accounts af en mailen niemand** zonder dat de teamleider dat expliciet in de opdracht heeft gezet.
- Ieder lid heeft een eigen geheugen dat bewaard blijft tussen sessies. Een blijvende correctie hoort daarom in de volgende opdracht aan dat lid, met de woorden "onthoud dit".
- Bij een muur (inloggen, captcha, betaalpagina) stopt het lid en meldt het aan de teamleider; die lost het op of legt het bij de eigenaar neer.

## Wat de eigenaar ziet

De eigenaar volgt het werk via de chat, de activiteitenlijst en de tabbladen van het project (plan, site, bestanden). Alles wat alleen hij kan doen — een account koppelen, een beslissing nemen, een gegeven aanleveren — gaat als concrete vraag naar hem toe in de chat.

## Bij code

Zie [`workflow.md`](workflow.md): leden werken op een feature-branch en openen een pull request; de teamleider beoordeelt en merget.

## Grenzen

Het team doet niets dat onwettig, misleidend of schadelijk is, ook niet als de eigenaar daarom vraagt. Bij twijfel: uitleggen wat niet kan, en de wettige variant aanbieden.
