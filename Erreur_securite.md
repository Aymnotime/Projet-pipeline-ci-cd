# Dossier de failles de securite

Date: 2026-04-27
Portee: `sio_backend` et `frontend_sio`

## Lecture rapide

En l'etat, l'application est vulnerable sur plusieurs points importants. Les risques les plus serieux sont:

- la modification ou suppression de donnees via SQL injection;
- l'acces a des fonctions admin sans verification solide;
- les mots de passe stockes et affiches en clair;
- l'execution de scripts malveillants via XSS.

En clair, quelqu'un de mal intentionne peut potentiellement lire, modifier ou supprimer des donnees, voire prendre la main sur des comptes.

## Details des failles

### 1. Injection SQL

Ce qui se passe:
le code construit des requetes SQL en collant directement les donnees envoyees par l'utilisateur.

Pourquoi c'est grave:
un attaquant peut contourner une connexion, lire la base ou supprimer des donnees.

Exemples visibles:

- [sio_backend/login.php](sio_backend/login.php#L20)
- [sio_backend/register.php](sio_backend/register.php#L21)
- [sio_backend/profile.php](sio_backend/profile.php#L23)
- [sio_backend/admin.php](sio_backend/admin.php#L30)
- [sio_backend/api/login.php](sio_backend/api/login.php#L33)
- [sio_backend/api/posts.php](sio_backend/api/posts.php#L44)
- [sio_backend/api/users.php](sio_backend/api/users.php#L41)

Ce qu'il faut faire:

- passer toutes les requetes en prepare/execute;
- valider les entiers avec un cast explicite;
- supprimer les noms de table dynamiques non controles dans `admin.php`.

### 2. Controle d'acces absent

Ce qui se passe:
des pages et API sensibles sont accessibles sans verifications solides cote serveur.

Pourquoi c'est grave:
on peut consulter ou modifier des donnees d'administration sans etre admin.

Exemples visibles:

- [sio_backend/admin.php](sio_backend/admin.php#L2)
- [sio_backend/api/users.php](sio_backend/api/users.php#L24)
- [sio_backend/api/users.php](sio_backend/api/users.php#L57)
- [sio_backend/api/posts.php](sio_backend/api/posts.php#L58)

Ce qu'il faut faire:

- verifier la session et le role avant chaque action sensible;
- refuser l'acces par defaut si l'utilisateur n'est pas reconnu;
- ignorer les donnees de role envoyees par le client.

### 3. Mots de passe en clair

Ce qui se passe:
les mots de passe sont compares, stockes et parfois affiches en clair.

Pourquoi c'est grave:
si la base est lue, tous les comptes sont exposes immediatement.

Exemples visibles:

- [sio_backend/login.php](sio_backend/login.php#L20)
- [sio_backend/register.php](sio_backend/register.php#L21)
- [sio_backend/profile.php](sio_backend/profile.php#L61)
- [sio_backend/profile.php](sio_backend/profile.php#L62)
- [sio_backend/init_db.php](sio_backend/init_db.php#L65)
- [sio_backend/init_db.php](sio_backend/init_db.php#L66)

Ce qu'il faut faire:

- utiliser `password_hash()`;
- verifier avec `password_verify()`;
- supprimer toute affichage du mot de passe;
- retirer les comptes de demonstration ou forcer leur changement.

### 4. IDOR

Ce qui se passe:
des identifiants en parametre permettent de viser un autre utilisateur ou un autre contenu.

Pourquoi c'est grave:
un utilisateur peut lire ou supprimer des ressources qui ne lui appartiennent pas.

Exemples visibles:

- [sio_backend/profile.php](sio_backend/profile.php#L21)
- [sio_backend/api/posts.php](sio_backend/api/posts.php#L52)
- [frontend_sio/index.html](frontend_sio/index.html#L119)

Ce qu'il faut faire:

- prendre l'identite depuis la session serveur;
- verifier la propriete de la ressource avant toute suppression;
- limiter les actions d'administration a un vrai compte admin.

### 5. XSS

Ce qui se passe:
des contenus issus de la base sont reinserés dans la page sans echappement.

Pourquoi c'est grave:
un contenu malicieux peut executer du JavaScript chez les visiteurs.

Exemples visibles:

- [sio_backend/index.php](sio_backend/index.php#L82)
- [sio_backend/admin.php](sio_backend/admin.php#L149)
- [sio_backend/profile.php](sio_backend/profile.php#L46)
- [frontend_sio/index.html](frontend_sio/index.html#L68)

Ce qu'il faut faire:

- echapper la sortie avec `htmlspecialchars()`;
- utiliser `textContent` cote frontend;
- ajouter une politique CSP.

### 6. Authentification trop dependante du client

Ce qui se passe:
le frontend garde l'etat de connexion dans `localStorage`, et l'API accepte un `user_id` fourni par le navigateur.

Pourquoi c'est grave:
un utilisateur peut se faire passer pour un autre en falsifiant les donnees envoyees.

Exemples visibles:

- [frontend_sio/login.html](frontend_sio/login.html#L55)
- [frontend_sio/index.html](frontend_sio/index.html#L40)
- [frontend_sio/index.html](frontend_sio/index.html#L83)
- [sio_backend/api/posts.php](sio_backend/api/posts.php#L40)

Ce qu'il faut faire:

- faire porter l'identite par le serveur, pas par le navigateur;
- utiliser des sessions HttpOnly ou un token signe verifie cote serveur;
- ne jamais faire confiance a `user_id` sans verification.

### 7. CORS trop ouvert

Ce qui se passe:
les API acceptent toutes les origines.

Pourquoi c'est important:
cela facilite la consommation des endpoints depuis des sites tiers non prevus.

Exemples visibles:

- [sio_backend/api/login.php](sio_backend/api/login.php#L6)
- [sio_backend/api/register.php](sio_backend/api/register.php#L5)
- [sio_backend/api/posts.php](sio_backend/api/posts.php#L5)
- [sio_backend/api/users.php](sio_backend/api/users.php#L5)

Ce qu'il faut faire:

- restreindre les origines autorisees;
- centraliser la politique CORS.

### 8. Gestion de session perfectible

Ce qui se passe:
la session n'est pas durcie apres connexion et le logout reste minimal.

Pourquoi c'est important:
cela augmente le risque de fixation ou de reutilisation de session.

Exemples visibles:

- [sio_backend/login.php](sio_backend/login.php#L26)
- [sio_backend/api/login.php](sio_backend/api/login.php#L38)
- [sio_backend/logout.php](sio_backend/logout.php#L3)

Ce qu'il faut faire:

- regenerer l'ID de session apres login;
- invalider proprement le cookie au logout;
- ajouter `HttpOnly`, `Secure` et `SameSite`.

### 9. Champs mot de passe visibles

Ce qui se passe:
les formulaires utilisent `type="text"` pour le mot de passe.

Pourquoi c'est un probleme:
le mot de passe apparait a l'ecran et peut etre vu ou copie.

Exemples visibles:

- [frontend_sio/login.html](frontend_sio/login.html#L22)
- [frontend_sio/register.html](frontend_sio/register.html#L26)
- [sio_backend/login.php](sio_backend/login.php#L60)
- [sio_backend/register.php](sio_backend/register.php#L60)

Ce qu'il faut faire:

- remplacer par `type="password"`.

## Plan d'action simple

Si tu veux aller a l'essentiel, fais dans cet ordre:

1. Corriger les injections SQL.
2. Bloquer les acces non autorises sur `admin.php` et les APIs sensibles.
3. Remplacer les mots de passe en clair par un hash securise.
4. Corriger les XSS.
5. Verrouiller la session et le CORS.

## Conclusion

Le code fonctionne pour une maquette, mais pas encore pour un usage securise. Le plus urgent est de fermer les injections SQL et les acces non verifies, car ce sont les failles qui donnent le plus de controle a un attaquant.
