const translations = new Map([
  ["Atelier sur la limitation du débit", "Rate Limiting Workshop"],
  ["Non connecté", "Not connected"], ["Rafale", "Burst"], ["Attente (s)", "Wait (s)"],
  ["Connecter", "Connect"], ["Consommer un jeton", "Spend a token"], ["Envoyer une rafale", "Fire burst"],
  ["Lancer l’atelier complet", "Run full workshop"], ["Mode présentation (F)", "Presentation mode (F)"],
  ["Mode présentation", "Presentation mode"],
  ["Étapes de la leçon", "Lesson steps"], ["À vous de jouer", "Your turn"],
  ["Notes de présentation", "Speaker notes"], ["Requêtes API en direct", "Live API requests"],
  ["requêtes réelles vers votre API ; les simulateurs ci-dessus sont des simulations", "real requests to your API; the simulators above are simulations"],
  ["Requêtes en direct", "Live requests"], ["Démarrez l’API, puis connectez-vous.", "Start the API, then connect."],
  ["étapes", "steps"], ["Précédent", "Previous"], ["Suivant", "Next"],
  ["envoyer", "send"], ["rafale", "burst"],
  ["Atelier interactif · ASP.NET Core", "Interactive workshop · ASP.NET Core"],
  ["Protéger une API, comparer les stratégies et observer leurs effets.", "Protect an API, compare strategies, and observe their effects."],
  ["Suivre le trajet d’une requête", "Follow a request through the pipeline"],
  ["Comparer la fenêtre fixe et le seau à jetons", "Compare fixed window and token bucket"],
  ["Observer les réponses HTTP 200 et 429, et le rôle de Redis", "Observe HTTP 200 and 429 responses, and the role of Redis"],
  ["Présentez l’objectif de l’atelier : comprendre comment la limitation du débit protège une API, puis comparer les stratégies à travers des simulations et des requêtes réelles.", "Introduce the workshop goal: understand how rate limiting protects an API, then compare strategies using simulations and real requests."],
  ["Suivre une requête", "Follow a request"], ["Du client au contrôleur : où la requête est-elle bloquée ?", "From client to controller: where is the request blocked?"],
  ["Choisissez une route et envoyez une requête : c’est un véritable appel HTTP.", "Choose a route and send a request: this makes a real HTTP call."],
  ["Les points verts atteignent le contrôleur ; les rouges sont bloqués en chemin.", "Green dots reach the controller; red dots are blocked along the way."],
  ["Cliquez sur un bloc pour découvrir son rôle.", "Click a block to learn what it does."],
  ["Commencez par le problème : une API doit rester équitable et disponible lorsque les clients envoient des rafales. Suivez le parcours de gauche à droite, puis montrez où chaque stratégie rejette les requêtes.", "Start with the problem: an API must remain fair and available when clients send bursts. Follow the path from left to right, then show where each strategy rejects requests."],
  ["Avantages et inconvénients animés", "Animated pros and cons"], ["Un court film pour chaque stratégie", "A short animation for each strategy"],
  ["Sans limite : rapide et simple, jusqu’à ce que le trafic submerge l’API.", "Unlimited: fast and simple, until traffic overwhelms the API."],
  ["Fenêtre fixe : économique et facile à comprendre, mais la réinitialisation autorise une deuxième rafale.", "Fixed window: inexpensive and easy to understand, but the reset allows a second burst."],
  ["Seau à jetons : autorise les rafales, puis se remplit progressivement, au prix d’un état à gérer et de réglages.", "Token bucket: allows bursts, then refills gradually, at the cost of state to manage and tuning."],
  ["Laissez le film tourner en boucle, ou choisissez une stratégie avec les onglets et faites défiler la chronologie. Chaque avantage et inconvénient apparaît au moment correspondant de l’animation.", "Let the animation loop, or choose a strategy with the tabs and scrub the timeline. Each pro and con appears at the corresponding moment."],
  ["Essayer la fenêtre fixe", "Try fixed window"], ["Un quota simple aux limites nettes", "A simple quota with clear boundaries"],
  ["N autorisations par fenêtre ; les requêtes supplémentaires reçoivent une réponse 429 et l’en-tête Retry-After.", "N permits per window; extra requests receive a 429 response and the Retry-After header."],
  ["Intégrée à ASP.NET Core et locale à un processus.", "Built into ASP.NET Core and local to one process."],
  ["Modifiez le quota et la durée de la fenêtre, puis testez la limite entre deux fenêtres.", "Change the quota and window duration, then test the boundary between two windows."],
  ["Envoyez des requêtes juste avant et juste après la réinitialisation pour déclencher une rafale à la frontière. Cette simulation est locale ; l’API réelle est testée dans l’étape de l’atelier.", "Send requests just before and just after the reset to trigger a boundary burst. This simulation is local; the real API is tested in the workshop stage."],
  ["Essayer le seau à jetons", "Try token bucket"], ["Un solde qui diminue puis se reconstitue", "A balance that decreases and then replenishes"],
  ["Chaque requête acceptée consomme un jeton.", "Each accepted request consumes one token."],
  ["Les jetons reviennent en continu, jusqu’à la capacité maximale.", "Tokens replenish continuously, up to the maximum capacity."],
  ["Modifiez la capacité et la vitesse de recharge, puis comparez le comportement.", "Change the capacity and refill rate, then compare the behavior."],
  ["Videz le seau, puis attendez et observez le retour d’un jeton. Le seau autorise une rafale contrôlée, puis régule le trafic continu. Les curseurs modifient la capacité et la vitesse de recharge.", "Empty the bucket, then wait and watch a token return. The bucket allows a controlled burst, then regulates continuous traffic. The sliders change its capacity and refill rate."],
  ["Lancer le test réel", "Run the live test"], ["Le même trafic sur vos trois routes", "The same traffic across all three routes"],
  ["Connectez-vous, puis lancez l’atelier complet : rafale et mesure du délai de rétablissement.", "Connect, then run the full workshop: burst traffic and measure recovery time."],
  ["L’atelier vérifie le JSON, la réponse 429 et les en-têtes Retry-After et de jetons.", "The workshop checks JSON, the 429 response, and the Retry-After and token headers."],
  ["Les voies ci-dessous affichent chaque requête en temps réel.", "The lanes below show every request in real time."],
  ["L’atelier complet dure environ 12 secondes, car il mesure le rétablissement. Il s’agit d’une démonstration du comportement, pas d’un test de débit. Le rétablissement est vérifié toutes les 250 ms : les durées sont donc approximatives.", "The full workshop takes about 12 seconds because it measures recovery. This demonstrates behavior; it is not a throughput test. Recovery is checked every 250 ms, so timings are approximate."],
  ["Où l’état est-il stocké ?", "Where is state stored?"], ["La mémoire est simple ; Redis est partagé", "Memory is simple; Redis is shared"],
  ["L’état en mémoire appartient à un seul processus et est réinitialisé au redémarrage.", "In-memory state belongs to one process and resets on restart."],
  ["Redis consomme les jetons de manière atomique (Lua) pour chaque instance.", "Redis consumes tokens atomically (Lua) across instances."],
  ["La fenêtre fixe reste locale ; Redis gère le seau à jetons.", "The fixed window remains local; Redis backs the token bucket."],
  ["Redis ajoute une dépendance opérationnelle, mais permet de partager réellement la limite entre les instances. En production, faites confiance à l’identité client transmise derrière les proxys et prévoyez le comportement à adopter si Redis est indisponible.", "Redis adds an operational dependency, but genuinely shares the limit across instances. In production, trust client identity forwarded by proxies and plan what to do if Redis is unavailable."],
  ["Quelle stratégie choisir ?", "Which strategy should you choose?"], ["Adaptez la stratégie au trafic", "Choose a strategy that fits the traffic"],
  ["Fenêtre fixe : un quota simple, avec de possibles rafales aux frontières.", "Fixed window: a simple quota, with possible boundary bursts."],
  ["Seau à jetons : des rafales contrôlées et une recharge progressive.", "Token bucket: controlled bursts and gradual refill."],
  ["Redis : nécessaire lorsque les instances doivent partager une limite.", "Redis: needed when instances must share a limit."],
  ["Pour conclure, demandez quel compromis compte le plus : la simplicité, la régularité du trafic ou le partage de l’état. Aucun algorithme n’est idéal dans tous les cas.", "To conclude, ask which trade-off matters most: simplicity, traffic smoothness, or shared state. No algorithm is ideal for every situation."],
  ["Sans limite", "Unlimited"], ["Fenêtre fixe", "Fixed window"], ["Seau à jetons", "Token bucket"],
  ["Clients", "Clients"], ["requêtes", "requests"], ["Limiteur", "Rate limiter"], ["contrôle du débit", "rate control"],
  ["API", "API"], ["Trois stratégies, un même objectif : une API disponible", "Three strategies, one goal: keep an API available"],
  ["Des clients envoient des requêtes à une API protégée par un limiteur de débit", "Clients send requests to an API protected by a rate limiter"],
  ["Seau à jetons + Redis", "Token bucket + Redis"], ["Fenêtre fixe", "Fixed window"],
  ["Client", "Client"], ["Routage", "Routing"], ["intergiciel", "middleware"], ["Contrôleur", "Controller"],
  ["200 + JSON", "200 + JSON"], ["429 + Retry-After", "429 + Retry-After"], ["requête rejetée", "rejected request"],
  ["Stockage des jetons", "Token storage"], ["mémoire | Redis", "memory | Redis"],
  ["Le client envoie GET /api/demo/<route>. Dans cette démonstration, son adresse IP sert de clé de limitation du débit.", "The client sends GET /api/demo/<route>. In this demo, its IP address is used as the rate-limit key."],
  ["Le routage choisit le point de terminaison et, avec lui, la stratégie de limitation du débit.", "Routing selects the endpoint and, with it, the rate-limiting strategy."],
  ["L’intergiciel consomme un jeton par requête sur /token-bucket. Si le seau est vide, il renvoie 429 avec Retry-After.", "The middleware consumes one token per request on /token-bucket. If the bucket is empty, it returns 429 with Retry-After."],
  ["Le limiteur intégré à ASP.NET compte les requêtes par fenêtre sur /fixed-window et renvoie 429 lorsque le quota est épuisé.", "The built-in ASP.NET limiter counts requests per window on /fixed-window and returns 429 when the quota is exhausted."],
  ["Le contrôleur construit la réponse JSON. Sur /token-bucket, il indique aussi le nombre de jetons restants.", "The controller builds the JSON response. On /token-bucket, it also reports the remaining token count."],
  ["Les requêtes rejetées s’arrêtent ici : HTTP 429 et un en-tête Retry-After indiquant au client quand réessayer.", "Rejected requests stop here: HTTP 429 and a Retry-After header tell the client when to try again."],
  ["Le stockage conserve les jetons de chaque client : en mémoire dans le processus ou dans Redis avec un script Lua atomique.", "Storage keeps each client's tokens: in process memory or in Redis with an atomic Lua script."],
  ["Envoyer une requête", "Send a request"], ["un véritable appel HTTP à votre API", "a real HTTP call to your API"],
  ["Choisissez une route et envoyez une requête. Cliquez sur un bloc pour découvrir son rôle.", "Choose a route and send a request. Click a block to learn what it does."],
  ["unlimited", "unlimited"], ["fixed-window", "fixed-window"], ["token-bucket", "token-bucket"],
  ["Envoyez une requête sur chacune des trois routes", "Send a request to each of the three routes"],
  ["Cliquez sur le bloc Seau à jetons pour découvrir son rôle", "Click the Token bucket block to learn what it does"],
  ["Videz le seau : envoyez rapidement 6 requêtes sur /token-bucket (B)", "Empty the bucket: quickly send 6 requests to /token-bucket (B)"],
  ["Envoyez des requêtes et observez la porte.", "Send requests and watch the gate."],
  ["Envoyer une requête", "Send a request"], ["Rafale ×5", "Burst ×5"], ["Réinitialiser", "Reset"],
  ["Quota", "Quota"], ["Fenêtre", "Window"], ["réinitialisation dans ", "reset in "], ["autorisations utilisées", "permits used"],
  ["porte fermée : HTTP 429", "gate closed: HTTP 429"], ["porte ouverte", "gate open"], ["Rafale à la frontière !", "Boundary burst!"],
  ["Fenêtre réinitialisée : le quota est à nouveau plein.", "Window reset: the quota is full again."],
  ["Réinitialisé.", "Reset."], ["Envoyez des requêtes et observez le seau se vider.", "Send requests and watch the bucket empty."],
  ["Capacité", "Capacity"], ["Recharge", "Refill"], ["Acceptée : un jeton rechargé a été consommé.", "Accepted: one replenished token was consumed."],
  ["Acceptée : une rafale est possible tant qu’il reste des jetons.", "Accepted: bursts are possible while tokens remain."],
  ["Réinitialisé : le seau est plein.", "Reset: the bucket is full."], ["Videz le seau : envoyez rapidement des requêtes jusqu’à obtenir une réponse 429", "Empty the bucket: quickly send requests until you get a 429 response"],
  ["Attendez : un jeton revient tout seul", "Wait: a token refills automatically"],
  ["Déplacez un curseur, puis envoyez une nouvelle rafale et comparez", "Move a slider, then send another burst and compare"],
  ["Un jeton est revenu : la recharge est continue, sans réinitialisation brutale.", "A token has refilled: replenishment is continuous, with no abrupt reset."],
  ["prochain jeton dans ", "next token in "], ["recharge", "refilling"], ["plein", "full"], ["200 autorisé", "200 allowed"], ["vide = 429", "empty = 429"],
  ["Les barres comptent toutes les requêtes envoyées à une route, y compris les attentes. Les barres pâles sont toujours en cours. La courbe représente le solde de jetons indiqué par RateLimit-Remaining.", "The bars count all requests sent to a route, including retries. Pale bars are still in progress. The line shows the token balance reported by RateLimit-Remaining."],
  ["Connectez-vous, puis lancez l’atelier complet (environ 12 s)", "Connect, then run the full workshop (about 12 s)"],
  ["Observez les barres grandir tandis que les voies se remplissent ci-dessous", "Watch the bars grow as the lanes below fill up"],
  ["Consultez les délais de rétablissement : combien de temps chaque limiteur est resté fermé", "Check recovery times: how long did each limiter stay closed?"],
  ["■ acceptées", "■ accepted"], ["■ 429", "■ 429"], ["témoin", "unlimited"], ["mesure en cours…", "measuring…"],
  ["Lancez l’atelier complet ou envoyez une rafale pour remplir le graphique.", "Run the full workshop or send a burst to populate the chart."],
  ["RateLimit-Remaining (seau à jetons)", "RateLimit-Remaining (token bucket)"], ["Consommez des jetons pour afficher le solde.", "Spend tokens to display the balance."],
  ["Mémoire (un seau par processus)", "Memory (one bucket per process)"], ["Redis (un seau partagé)", "Redis (one shared bucket)"],
  ["Envoyer vers l’API #1", "Send to API #1"], ["Envoyer vers l’API #2", "Send to API #2"], ["Envoyer ×6 en alternance", "Send ×6 alternately"],
  ["seau propre", "local bucket"], ["le client peut utiliser le quota sur chaque instance", "the client can use the quota on each instance"],
  ["Lua : atomique", "Lua: atomic"], ["un seul seau, quelle que soit l’instance qui répond", "one bucket, regardless of which instance responds"],
  ["Envoyez des requêtes vers l’une ou l’autre instance.", "Send requests to either instance."],
  ["Essayez deux scénarios différents", "Try two different scenarios"],
  ["Choisissez un scénario :", "Choose a scenario:"], ["Chaque scénario met en évidence la stratégie la mieux adaptée.", "Each scenario highlights the best-fit strategy."],
  ["Idéal pour", "Best for"], ["Appelants de confiance, tests de charge", "Trusted callers, load tests"], ["Quotas stricts et simples", "Strict, simple quotas"],
  ["Trafic en rafales, recharge progressive", "Burst traffic, gradual refill"], ["Plusieurs instances d’API", "Multiple API instances"],
  ["Point faible", "Trade-off"], ["Aucune protection", "No protection"], ["Rafales aux frontières", "Boundary bursts"],
  ["Nécessite des réglages", "Requires tuning"], ["Dépendance supplémentaire", "Additional dependency"], ["État", "State"],
  ["Aucun", "None"], ["Compteur local", "Local counter"], ["Jetons par client", "Tokens per client"], ["Partagé et atomique", "Shared and atomic"],
  ["API publique avec des pics de trafic", "Public API with traffic spikes"], ["Absorbe une rafale, puis régule le trafic continu grâce à la recharge.", "Absorbs a burst, then regulates continuous traffic through replenishment."],
  ["Tentatives de connexion", "Login attempts"], ["Un quota strict et simple (par exemple 5 par minute), facile à expliquer et économique.", "A strict, simple quota (for example, 5 per minute) that is easy to explain and inexpensive."],
  ["Trois instances derrière un répartiteur de charge", "Three instances behind a load balancer"], ["Un seau partagé applique une limite unique au client, quelle que soit l’instance qui répond.", "A shared bucket applies one limit to a client, regardless of which instance responds."],
  ["Outil interne rapide sur un seul serveur", "Fast internal tool on a single server"], ["Un seul processus et des règles simples suffisent.", "One process and simple rules are enough."],
  ["Tâche par lots ou test de charge de confiance", "Batch job or trusted load test"], ["Aucune stratégie : vous voulez un débit maximal et vous contrôlez l’appelant.", "No strategy: you want maximum throughput and control the caller."],
  ["Arrêt", "Stopped"], ["Connecté", "Connected"], ["API inaccessible", "API unavailable"],
  ["limiteur ASP.NET", "ASP.NET limiter"], ["mémoire / Redis", "memory / Redis"],
  ["Aucune requête pour le moment", "No requests yet"], ["En cours…", "In progress…"],
  ["Vérification de l’état de l’API réussie.", "API health check succeeded."],
  ["Impossible de joindre l’API. Démarrez-la avec dotnet run, puis réessayez.", "Could not reach the API. Start it with dotnet run, then try again."],
  ["La rafale doit compter de 2 à 100 requêtes et l’attente doit être de 1 à 300 s.", "Burst size must be 2–100 requests and wait time must be 1–300 s."],
  ["seau vide, consultez Retry-After", "bucket empty; check Retry-After"], ["Atelier terminé. Comparez les résultats mesurés.", "Workshop complete. Compare the measured results."],
  ["Seau à jetons : en-têtes RateLimit manquants", "Token bucket: missing RateLimit headers"],
  ["remainingTokens ne correspond pas à RateLimit-Remaining", "remainingTokens does not match RateLimit-Remaining"],
  ["acceptées", "accepted"], ["rejetées", "rejected"], ["limitées", "rate limited"], ["API inaccessible", "API unavailable"],
  ["clients", "clients"], ["surchargée", "overloaded"], ["sans stratégie : chaque requête passe directement", "no strategy: every request passes straight through"],
  ["charge", "load"], ["fenêtre réinitialisée : quota à nouveau plein", "window reset: quota full again"],
  ["Pause", "Pause"], ["Lire", "Play"], ["Chronologie", "Timeline"], ["Explication animée", "Animated explanation"],
  ["Le plus rapide : aucun contrôle ni état à gérer", "Fastest: no checks or state to manage"],
  ["Aucun réglage nécessaire", "No configuration needed"],
  ["La charge augmente sans contrôle avec le trafic", "Load grows unchecked with traffic"],
  ["Un client trop bavard peut mettre l’API à terre", "A noisy client can take down the API"],
  ["Simple : un compteur et un minuteur", "Simple: one counter and one timer"],
  ["Économique : presque aucune mémoire", "Inexpensive: almost no memory"],
  ["Quota épuisé : les requêtes supplémentaires reçoivent une réponse 429", "Quota exhausted: extra requests receive a 429 response"],
  ["La réinitialisation autorise aussitôt une deuxième rafale", "The reset immediately allows a second burst"],
  ["Absorbe une rafale : le seau commence plein", "Absorbs a burst: the bucket starts full"],
  ["Puis régule le trafic : les jetons se reconstituent progressivement", "Then regulates traffic: tokens replenish gradually"],
  ["La capacité et la vitesse de recharge doivent être réglées", "Capacity and refill rate need tuning"],
  ["État par client : partagez-le entre les instances avec Redis", "Per-client state: share it across instances with Redis"],
  ["Fenêtre fixe", "Fixed window"], ["Sans limite", "Unlimited"], ["Seau à jetons", "Token bucket"]
]);

const englishToFrench = new Map([...translations].map(([french, english]) => [english, french]));
const patterns = [
  [/^Stage (\d+) of (\d+)$/, /^Étape (\d+) sur (\d+)$/, (m) => `Step ${m[1]} of ${m[2]}`, (m) => `Étape ${m[1]} sur ${m[2]}`],
  [/^Connecté · (.+)$/, /^Connected · (.+)$/, (m) => `Connected · ${m[1]}`, (m) => `Connecté · ${m[1]}`],
  [/^HTTP (\d+) · (.+) ms$/, /^HTTP (\d+) · (.+) ms$/, (m) => `HTTP ${m[1]} · ${m[2]} ms`, (m) => `HTTP ${m[1]} · ${m[2]} ms`],
  [/^Bloquée · nouvel essai dans (.+) s$/, /^Blocked · retry in (.+) s$/, (m) => `Blocked · retry in ${m[1]} s`, (m) => `Bloquée · nouvel essai dans ${m[1]} s`],
  [/^Rafale de (\d+) requêtes par route terminée\.$/, /^Burst of (\d+) requests per route complete\.$/, (m) => `Burst of ${m[1]} requests per route complete.`, (m) => `Rafale de ${m[1]} requêtes par route terminée.`],
  [/^Rafale à la frontière : (\d+) requêtes acceptées en (.+) s, soit plus que le quota de (\d+)\.$/, /^Boundary burst: (\d+) requests accepted in (.+) s, exceeding the quota of (\d+)\.$/, (m) => `Boundary burst: ${m[1]} requests accepted in ${m[2]} s, exceeding the quota of ${m[3]}.`, (m) => `Rafale à la frontière : ${m[1]} requêtes acceptées en ${m[2]} s, soit plus que le quota de ${m[3]}.`],
  [/^429 : quota épuisé\. Réessayez dans (.+) s\.$/, /^429: quota exhausted\. Retry in (.+) s\.$/, (m) => `429: quota exhausted. Retry in ${m[1]} s.`, (m) => `429 : quota épuisé. Réessayez dans ${m[1]} s.`],
  [/^429 : le seau est vide\. Prochain jeton dans (.+) s\.$/, /^429: bucket is empty\. Next token in (.+) s\.$/, (m) => `429: bucket is empty. Next token in ${m[1]} s.`, (m) => `429 : le seau est vide. Prochain jeton dans ${m[1]} s.`],
  [/^réinitialisation dans (.+) s$/, /^reset in (.+) s$/, (m) => `reset in ${m[1]} s`, (m) => `réinitialisation dans ${m[1]} s`],
  [/^prochain jeton dans (.+) s$/, /^next token in (.+) s$/, (m) => `next token in ${m[1]} s`, (m) => `prochain jeton dans ${m[1]} s`],
  [/^(\d+) autorisations utilisées sur (\d+)\.$/, /^(\d+) permits used out of (\d+)\.$/, (m) => `${m[1]} permits used out of ${m[2]}.`, (m) => `${m[1]} autorisations utilisées sur ${m[2]}.`],
  [/^(\d+) acceptées · (\d+) rejetées$/, /^(\d+) accepted · (\d+) rejected$/, (m) => `${m[1]} accepted · ${m[2]} rejected`, (m) => `${m[1]} acceptées · ${m[2]} rejetées`],
  [/^(\d+) acceptées sur (\d+) envoyées \(limite : (\d+)\)$/, /^(\d+) accepted out of (\d+) sent \(limit: (\d+)\)$/, (m) => `${m[1]} accepted out of ${m[2]} sent (limit: ${m[3]})`, (m) => `${m[1]} acceptées sur ${m[2]} envoyées (limite : ${m[3]})`],
  [/^(\d+) requêtes acceptées malgré la limite de (\d+) : chaque processus compte de son côté\.$/, /^(\d+) requests accepted despite the limit of (\d+): each process counts separately\.$/, (m) => `${m[1]} requests accepted despite the limit of ${m[2]}: each process counts separately.`, (m) => `${m[1]} requêtes acceptées malgré la limite de ${m[2]} : chaque processus compte de son côté.`],
  [/^La limite est respectée : (\d+) requêtes acceptées, les autres ont reçu 429\.$/, /^Limit respected: (\d+) requests accepted; the rest received 429\.$/, (m) => `Limit respected: ${m[1]} requests accepted; the rest received 429.`, (m) => `La limite est respectée : ${m[1]} requêtes acceptées, les autres ont reçu 429.`],
  [/^(\d+) acceptées, (\d+) rejetées\.$/, /^(\d+) accepted, (\d+) rejected\.$/, (m) => `${m[1]} accepted, ${m[2]} rejected.`, (m) => `${m[1]} acceptées, ${m[2]} rejetées.`],
  [/^HTTP 200 · (\d+) jetons sur (\d+) restants$/, /^HTTP 200 · (\d+) of (\d+) tokens remaining$/, (m) => `HTTP 200 · ${m[1]} of ${m[2]} tokens remaining`, (m) => `HTTP 200 · ${m[1]} jetons sur ${m[2]} restants`],
  [/^charge (\d+)%$/, /^load (\d+)%$/, (m) => `load ${m[1]}%`, (m) => `charge ${m[1]}%`],
  [/^fenêtre (\d+)$/, /^window (\d+)$/, (m) => `window ${m[1]}`, (m) => `fenêtre ${m[1]}`],
  [/^(\d+) jetons$/, /^(\d+) tokens$/, (m) => `${m[1]} tokens`, (m) => `${m[1]} jetons`],
  [/^rétabli en (.+) s$/, /^recovered in (.+) s$/, (m) => `recovered in ${m[1]} s`, (m) => `rétabli en ${m[1]} s`],
  [/^HTTP (\d+) · (\d+) jetons sur (\d+) restants$/, /^HTTP (\d+) · (\d+) of (\d+) tokens remaining$/, (m) => `HTTP ${m[1]} · ${m[2]} of ${m[3]} tokens remaining`, (m) => `HTTP ${m[1]} · ${m[2]} jetons sur ${m[3]} restants`],
  [/^(unlimited|fixed-window|token-bucket) a renvoyé le code HTTP (\d+)$/, /^(unlimited|fixed-window|token-bucket) returned HTTP code (\d+)$/, (m) => `${m[1]} returned HTTP code ${m[2]}`, (m) => `${m[1]} a renvoyé le code HTTP ${m[2]}`],
  [/^(unlimited|fixed-window|token-bucket) : réponse 429 sans en-tête Retry-After correspondant$/, /^(unlimited|fixed-window|token-bucket): 429 response has no matching Retry-After header$/, (m) => `${m[1]}: 429 response has no matching Retry-After header`, (m) => `${m[1]} : réponse 429 sans en-tête Retry-After correspondant`],
  [/^(unlimited|fixed-window|token-bucket) : contenu de réponse inattendu$/, /^(unlimited|fixed-window|token-bucket): unexpected response body$/, (m) => `${m[1]}: unexpected response body`, (m) => `${m[1]} : contenu de réponse inattendu`],
  [/^(unlimited|fixed-window|token-bucket) : (\d+)\/(\d+) · (\d+) acceptées · (\d+) limitées$/, /^(unlimited|fixed-window|token-bucket): (\d+)\/(\d+) · (\d+) accepted · (\d+) rate limited$/, (m) => `${m[1]}: ${m[2]}/${m[3]} · ${m[4]} accepted · ${m[5]} rate limited`, (m) => `${m[1]} : ${m[2]}/${m[3]} · ${m[4]} acceptées · ${m[5]} limitées`],
  [/^(.+) est toujours épuisée ; augmentez le délai d’attente ou redémarrez l’API$/, /^(.+) is still exhausted; increase the wait time or restart the API$/, (m) => `${m[1]} is still exhausted; increase the wait time or restart the API`, (m) => `${m[1]} est toujours épuisée ; augmentez le délai d’attente ou redémarrez l’API`],
  [/^(.+) nécessite une rafale plus importante pour montrer les deux résultats$/, /^(.+) needs a larger burst to show both outcomes$/, (m) => `${m[1]} needs a larger burst to show both outcomes`, (m) => `${m[1]} nécessite une rafale plus importante pour montrer les deux résultats`],
  [/^Arrêt : (.+)$/, /^Stopped: (.+)$/, (m) => `Stopped: ${m[1]}`, (m) => `Arrêt : ${m[1]}`],
  [/^\/(unlimited|fixed-window|token-bucket) : requête acceptée, le contrôleur a construit la réponse\.$/, /^\/(unlimited|fixed-window|token-bucket): request accepted; the controller built the response\.$/, (m) => `/${m[1]}: request accepted; the controller built the response.`, (m) => `/${m[1]} : requête acceptée, le contrôleur a construit la réponse.`],
  [/^\/(unlimited|fixed-window|token-bucket) : HTTP 429, arrêtée (?:par l’intergiciel : le seau est vide|par le limiteur : la fenêtre est pleine)\.$/, /^\/(unlimited|fixed-window|token-bucket): HTTP 429, stopped (?:by middleware: the bucket is empty|by the limiter: the window is full)\.$/, (m) => `/${m[1]}: HTTP 429, stopped ${m[0].includes("seau") ? "by middleware: the bucket is empty" : "by the limiter: the window is full"}.`, (m) => `/${m[1]} : HTTP 429, arrêtée ${m[0].includes("middleware") ? "par l’intergiciel : le seau est vide" : "par le limiteur : la fenêtre est pleine"}.`],
];

let language = "fr";
try { language = localStorage.getItem("rate-limit-lab-language") === "en" ? "en" : "fr"; } catch {}

function translate(value) {
  if (language === "fr") return englishToFrench.get(value) ?? matchPattern(value, false) ?? value;
  return translations.get(value) ?? matchPattern(value, true) ?? value;
}

function matchPattern(value, toEnglish) {
  for (const [frenchPattern, englishPattern, englishText, frenchText] of patterns) {
    const match = value.match(toEnglish ? frenchPattern : englishPattern);
    if (match) return (toEnglish ? englishText : frenchText)(match);
  }
  return null;
}

function localize(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const value = node.nodeValue, trimmed = value.trim();
    if (!trimmed) return;
    const translated = translate(trimmed);
    if (translated !== trimmed) node.nodeValue = value.replace(trimmed, translated);
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  for (const name of ["title", "aria-label"]) {
    const value = node.getAttribute(name);
    if (value) {
      const translated = translate(value);
      if (translated !== value) node.setAttribute(name, translated);
    }
  }
  node.childNodes.forEach(localize);
}

function updateLanguageButton() {
  const button = document.querySelector("#language");
  if (!button) return;
  button.textContent = language === "fr" ? "EN" : "FR";
  const label = language === "fr" ? "Passer en anglais" : "Switch to French";
  button.setAttribute("aria-label", label);
  button.title = label;
}

export function getLanguage() { return language; }

export function setLanguage(next) {
  language = next === "en" ? "en" : "fr";
  try { localStorage.setItem("rate-limit-lab-language", language); } catch {}
  document.documentElement.lang = language;
  localize(document.documentElement);
  updateLanguageButton();
}

document.documentElement.lang = language;
localize(document.documentElement);
updateLanguageButton();
new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === "characterData") localize(record.target);
    else if (record.type === "attributes") localize(record.target);
    else record.addedNodes.forEach(localize);
  }
}).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["title", "aria-label"] });