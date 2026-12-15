Come funziona

Lo script legge paths e operations da api-schema.ts con il compiler API di TypeScript, che è già tra le devDependencies. I service seguono lo stesso schema di quelli esistenti:

Raggruppamento: un file per risorsa, cioè il primo segmento dopo /api/v1/. Per esempio articoli-non-conformita.service.ts esporta articoliNonConformitaService.
Tipi: components["schemas"]["ArticoloDTO"] diventa l'alias esportato (ArticoloDto), e gli import si generano da soli.
Paginazione: se la query contiene solo page/size/sort, l'argomento diventa page: PageParams = {}. Se c'è anche un body, questo si chiama filter, come in findAll(filter, page, signal).
Altri query param: fino a 2 diventano argomenti singoli, oltre si usa query: QueryOf<"operationId"> (da \_shared/types).
Multipart: argomenti file: Blob o files: Blob[] con bodySerializer: multipart.
Risposte: senza body si usa unwrapVoid. Le risposte text/plain o _/_ di tipo string ricevono parseAs: "text", quelle binarie o ndjson parseAs: "blob".
signal?: AbortSignal: solo per le letture (GET e POST paginate).
Commenti: ogni metodo ha come JSDoc il summary dell'endpoint.
I nomi dei metodi non coincidono sempre con quelli attuali

Gli operationId del backend sono inutilizzabili (id_1, update_2, …), quindi i nomi si ricavano da metodo HTTP e path:

findAll, findById, create, update, patch, remove
findByArticolo per articolo/{id}
countEvasi per counters/evasi
findStorico per una POST paginata
Spesso il risultato è uguale a quello scritto a mano, ma non sempre. In users per esempio vengono findUsername invece di findByUsername, findMe invece di me e permissions invece di addPermission. Anche i raggruppamenti cambiano: systemService si divide in info, health, password e altri file.

Per questo la cartella di default è src/services/\_generated. Anche con --out src/services, i file scritti a mano non vengono toccati senza --force: lo script li riconosce perché manca l'header // AUTO-GENERATED. Se decidete di sostituire i service attuali con quelli generati, bisognerà aggiornare i nomi dei metodi dove vengono chiamati.
