import{_ as t,o as a,c as s,a2 as r}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/core","description":"","frontmatter":{},"headers":[],"params":{"pkg":"core"},"relativePath":"fr/guide/api/core.md","filePath":"fr/guide/api/[pkg].md"}'),o={name:"fr/guide/api/core.md"};function n(i,e,d,l,c,p){return a(),s("div",null,[...e[0]||(e[0]=[r(`<h1 id="formivue-core" tabindex="-1">@formivue/core <a class="header-anchor" href="#formivue-core" aria-label="Permalink to &quot;@formivue/core&quot;">​</a></h1><p>Créer et valider le formulaire partagé par les champs avec <code>createForm</code>.</p><h2 id="usage-1" tabindex="-1">Créer le modèle et retrouver ses champs <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Créer le modèle et retrouver ses champs {#usage-1}&quot;">​</a></h2><p><code>createForm</code> conserve deux jeux de valeurs. Utilisez <code>initialValues</code> pour les données chargées à l’ouverture et <code>values</code> pour une saisie déjà en cours. Par exemple, pour reprendre une commande modifiée hors ligne, gardez la version du serveur comme référence et placez les modifications locales dans les valeurs courantes. Une réinitialisation peut alors retrouver la version du serveur.</p><p><code>form.createField</code> combine <code>basePath</code> et <code>name</code> pour calculer une adresse. À adresse identique, le formulaire réutilise normalement le champ existant. Pour modifier son libellé après création, appelez <code>field.setTitle</code>. Un deuxième appel à la fabrique avec un autre titre risque de vous rendre le premier modèle inchangé.</p><p><code>form.query</code> sélectionne les adresses enregistrées au moment de la requête. <code>query.take</code> lit le premier résultat, <code>query.map</code> produit un tableau et <code>query.forEach</code> applique un traitement à chacun. Relancez la requête après une insertion. Pour lire une donnée avant le montage de son contrôle, utilisez <code>form.getValuesIn</code>.</p><h2 id="usage-2" tabindex="-1">Écrire sans perdre les autres valeurs <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Écrire sans perdre les autres valeurs {#usage-2}&quot;">​</a></h2><p><code>form.setValues</code> accepte un objet. Avec <code>merge</code> par défaut ou <code>deepMerge</code>, modifier seulement <code>address.city</code> garde <code>address.zip</code>. Un tableau fourni remplace le tableau précédent en entier. Avec <code>shallowMerge</code>, un nouvel objet <code>address</code> remplace toute l’adresse. Avec <code>overwrite</code>, les clés absentes du nouvel objet disparaissent à la racine. <code>form.setInitialValues</code> applique les mêmes stratégies à la référence.</p><p><code>field.setValue</code> convient pour une écriture du programme. Dans un contrôle personnalisé, attendez <code>field.onInput</code> pour enregistrer la saisie, marquer le champ et ses parents comme modifiés, avertir les abonnés et exécuter les validateurs de saisie. Branchez aussi <code>field.onFocus</code> et <code>field.onBlur</code> si le formulaire suit les visites ou valide à la sortie du champ.</p><p><code>form.createVoidField</code> ajoute un niveau à l’adresse du contrôle sans ajouter de propriété au JSON. Pour un champ <code>city</code> placé dans une carte <code>panel</code>, cherchez le contrôle à <code>panel.city</code> et lisez la valeur à <code>city</code>. Avec <code>form.createObjectField</code>, le groupe fait partie du chemin de données.</p><h2 id="usage-3" tabindex="-1">Validation, soumission et retour en arrière <a class="header-anchor" href="#usage-3" aria-label="Permalink to &quot;Validation, soumission et retour en arrière {#usage-3}&quot;">​</a></h2><p><code>form.validate</code> contrôle par défaut les champs visibles et éditables. Un champ peut définir <code>validatePattern</code> et <code>validateDisplay</code> pour remplacer les filtres du formulaire. Un champ obligatoire ignoré peut donc simplement être en lecture seule. La propriété <code>valid</code> reflète les erreurs enregistrées, elle ne déclenche aucun contrôle.</p><p><code>form.submit</code> valide avant d’appeler le gestionnaire. Si la validation échoue, consultez <code>form.errors</code> et les messages <code>field.selfErrors</code>. Si la requête du gestionnaire échoue, conservez la saisie pour une nouvelle tentative. Évitez de valider deux fois en appelant systématiquement <code>validate</code> juste avant <code>submit</code>.</p><p><code>form.reset</code> accepte un motif puis des options. <code>preserveValues</code> conserve la saisie tout en effaçant messages et marques de modification. <code>forceClear</code> rétablit une valeur vide adaptée au champ au lieu de sa valeur initiale. <code>validate</code> relance les contrôles après la remise à zéro. Pour annuler uniquement une adresse, ciblez ses champs avec <code>address.*</code>.</p><h2 id="usage-4" tabindex="-1">Abonnements et champs répétés <a class="header-anchor" href="#usage-4" aria-label="Permalink to &quot;Abonnements et champs répétés {#usage-4}&quot;">​</a></h2><p><code>form.addEffects</code> ignore un identifiant déjà enregistré. Pour remplacer un abonnement lié à un client, appelez <code>form.removeEffects</code> avec le même identifiant avant de le recréer. Pour écouter les événements bruts, rangez le nombre renvoyé par <code>form.subscribe</code> et passez-le à <code>form.unsubscribe</code> au démontage.</p><p><code>onFieldValueChange</code> observe aussi les changements du programme. <code>onFieldInputValueChange</code> permet de réserver une opération à la saisie, par exemple effacer la commune quand l’utilisateur change de pays. <code>onFieldReact</code> collecte les dépendances lues dans son rappel. Évitez une boucle en comparant la valeur calculée à la valeur actuelle avant d’écrire.</p><p><code>form.createArrayField</code> fournit les opérations de liste. Attendez <code>arrayField.move</code> ou <code>arrayField.remove</code> avant de rechercher la ligne à son nouvel indice. <code>arrayField.spliceValue</code> synchronise valeurs et adresses sans émettre d’événement de saisie. Réservez cette opération aux synchronisations qui ne doivent pas déclencher les effets de saisie.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Créez le champ avant de le rechercher. Son écriture se propage au formulaire et la lecture du chemin renvoie Lyon. Passez les données de départ dans <code>initialValues</code>. Le <code>Form</code> retourné gère les champs. Lisez les données courantes dans <code>form.values</code> et appelez <code>form.validate()</code> avant la sauvegarde.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Path } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/path&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">()</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> city</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">city.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValue</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Modifier une commande, valider sa destination et déplacer une ligne. Le montant suit la ligne à sa nouvelle adresse.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm, onFieldValueChange } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  initialValues: { city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Paris&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, rows: [{ amount: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">10</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }, { amount: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">25</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> field</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">field.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setRequired</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">true</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">field.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValue</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setFieldState</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, { title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Destination&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getFieldState</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">), form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">query</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">take</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">validate</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> rows</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createArrayField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> rows.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">move</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;rows.0.amount&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) </span><span style="--shiki-light:#6A737D;--shiki-dark:#6A737D;">// 25</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> rows.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">push</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ amount: </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">40</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> rows.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">remove</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> contact</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">createObjectField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ name: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;contact&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> })</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> contact.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">addProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;email&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;alice@example.org&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (contact.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">existProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;email&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> contact.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">removeProperty</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;email&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">addEffects</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, () </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">  onFieldValueChange</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">city</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(city.value))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">removeEffects</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;trip&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">submit</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">async</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (</span><span style="--shiki-light:#E36209;--shiki-dark:#FFAB70;">values</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">) </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=&gt;</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> JSON</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">stringify</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(values))</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">await</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">reset</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./path.html"><code>@formivue/path</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-core-1" tabindex="-1"><code>@formivue/core</code> <a class="header-anchor" href="#formivue-core-1" aria-label="Permalink to &quot;\`@formivue/core\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createEffectContext</code> · Fonction</summary><pre><code>createEffectContext&lt;T = any&gt;(defaultValue?)

Paramètres
  defaultValue?: T

Retour
{
  provide(value?: T): void;
  consume(): T;
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L481">Extrait du test</a></strong><pre><code>const context = createEffectContext&lt;number&gt;()</code></pre></details><details class="api-symbol"><summary><code>effectContext.provide</code> · Méthode</summary><p>Expose une valeur lors de l’enregistrement pour partager un contexte entre effets imbriqués.</p><pre><code>effectContext.provide(value?)

Paramètres
  value?: T

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>effectContext.provide(form)</code></pre></details><details class="api-symbol"><summary><code>effectContext.consume</code> · Méthode</summary><p>Récupère la valeur fournie lors de l’enregistrement des effets englobants.</p><pre><code>effectContext.consume()

Paramètres
  Aucun

Retour
T</code></pre><strong>Exemple d’appel</strong><pre><code>effectContext.consume()</code></pre></details><details class="api-symbol"><summary><code>createEffectHook</code> · Fonction</summary><pre><code>createEffectHook&lt;F extends (payload: any, ...ctxs: any[]) =&gt; AnyFunction&gt;(type, callback?)

Paramètres
  type: string
  callback?: F

Retour
(...args: Parameters&lt;ReturnType&lt;F&gt;&gt;) =&gt; void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L102">Extrait du test</a></strong><pre><code>createEffectHook(&#39;yyy&#39;, () =&gt; () =&gt; {})</code></pre></details><details class="api-symbol"><summary><code>createForm</code> · Fonction</summary><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>createForm&lt;T extends object = any&gt;(options?)

Paramètres
  options?: IFormProps&lt;T&gt;

Retour
Form&lt;T&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const form = createForm({
  initialValues: { city: &#39;Paris&#39;, rows: [{ amount: 10 }, { amount: 25 }] },
})</code></pre></details><details class="api-symbol"><summary><code>getLocaleByPath</code> · Fonction</summary><pre><code>getLocaleByPath(path, lang?)

Paramètres
  path: string
  lang?: string

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L20">Extrait du test</a></strong><pre><code>getLocaleByPath(&#39;pattern&#39;, &#39;vi&#39;)</code></pre></details><details class="api-symbol"><summary><code>getValidateLocaleIOSCode</code> · Fonction</summary><pre><code>getValidateLocaleIOSCode(language)

Paramètres
  language: string

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/validator/src/__tests__/registry.spec.ts#L10">Extrait du test</a></strong><pre><code>getValidateLocaleIOSCode(&#39;en-US&#39;)</code></pre></details><details class="api-symbol"><summary><code>isArrayField</code> · Fonction</summary><pre><code>isArrayField&lt;Decorator extends JSXComponent = any, Component extends JSXComponent = any&gt;(node)

Paramètres
  node: any

Retour
node is ArrayField&lt;Decorator, Component&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L50">Extrait du test</a></strong><pre><code>isArrayField(array)</code></pre></details><details class="api-symbol"><summary><code>isArrayFieldState</code> · Fonction</summary><pre><code>isArrayFieldState(state)

Paramètres
  state: any

Retour
state is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L51">Extrait du test</a></strong><pre><code>isArrayFieldState(array.getState())</code></pre></details><details class="api-symbol"><summary><code>isDataField</code> · Fonction</summary><pre><code>isDataField(node)

Paramètres
  node: any

Retour
node is DataField</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L68">Extrait du test</a></strong><pre><code>isDataField(void_)</code></pre></details><details class="api-symbol"><summary><code>isDataFieldState</code> · Fonction</summary><pre><code>isDataFieldState(node)

Paramètres
  node: any

Retour
node is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L69">Extrait du test</a></strong><pre><code>isDataFieldState(void_.getState())</code></pre></details><details class="api-symbol"><summary><code>isField</code> · Fonction</summary><pre><code>isField&lt;Decorator extends JSXComponent = any, Component extends JSXComponent = any, TextType = any, ValueType = any&gt;(node)

Paramètres
  node: any

Retour
node is Field&lt;Decorator, Component, TextType, ValueType&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L364">Extrait du test</a></strong><pre><code>isField(aa)</code></pre></details><details class="api-symbol"><summary><code>isFieldState</code> · Fonction</summary><pre><code>isFieldState(state)

Paramètres
  state: any

Retour
state is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L45">Extrait du test</a></strong><pre><code>isFieldState(normal.getState())</code></pre></details><details class="api-symbol"><summary><code>isForm</code> · Fonction</summary><pre><code>isForm(node)

Paramètres
  node: any

Retour
node is Form</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L86">Extrait du test</a></strong><pre><code>isForm(form)</code></pre></details><details class="api-symbol"><summary><code>isFormState</code> · Fonction</summary><pre><code>isFormState&lt;T extends Record&lt;any, any&gt; = any&gt;(state)

Paramètres
  state: any

Retour
state is IFormState&lt;T&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L87">Extrait du test</a></strong><pre><code>isFormState(form.getState())</code></pre></details><details class="api-symbol"><summary><code>isGeneralField</code> · Fonction</summary><pre><code>isGeneralField(node)

Paramètres
  node: any

Retour
node is GeneralField</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L73">Extrait du test</a></strong><pre><code>isGeneralField(normal)</code></pre></details><details class="api-symbol"><summary><code>isGeneralFieldState</code> · Fonction</summary><pre><code>isGeneralFieldState(node)

Paramètres
  node: any

Retour
node is IGeneralFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L78">Extrait du test</a></strong><pre><code>isGeneralFieldState(normal.getState())</code></pre></details><details class="api-symbol"><summary><code>isObjectField</code> · Fonction</summary><pre><code>isObjectField&lt;Decorator extends JSXComponent = any, Component extends JSXComponent = any&gt;(node)

Paramètres
  node: any

Retour
node is ObjectField&lt;Decorator, Component&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L56">Extrait du test</a></strong><pre><code>isObjectField(object)</code></pre></details><details class="api-symbol"><summary><code>isObjectFieldState</code> · Fonction</summary><pre><code>isObjectFieldState(state)

Paramètres
  state: any

Retour
state is IFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L57">Extrait du test</a></strong><pre><code>isObjectFieldState(object.getState())</code></pre></details><details class="api-symbol"><summary><code>isQuery</code> · Fonction</summary><pre><code>isQuery(query)

Paramètres
  query: any

Retour
query is Query</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L91">Extrait du test</a></strong><pre><code>isQuery(form.query(&#39;*&#39;))</code></pre></details><details class="api-symbol"><summary><code>isVoidField</code> · Fonction</summary><pre><code>isVoidField&lt;Decorator = any, Component = any, TextType = any&gt;(node)

Paramètres
  node: any

Retour
node is VoidField&lt;Decorator, Component, TextType&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L341">Extrait du test</a></strong><pre><code>isVoidField(target)</code></pre></details><details class="api-symbol"><summary><code>isVoidFieldState</code> · Fonction</summary><pre><code>isVoidFieldState(state)

Paramètres
  state: any

Retour
state is IVoidFieldState</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L63">Extrait du test</a></strong><pre><code>isVoidFieldState(void_.getState())</code></pre></details><details class="api-symbol"><summary><code>LifeCycleTypes</code> · Export</summary><pre><code>enum LifeCycleTypes {
  /**
   * Form LifeCycle
   **/
  ON_FORM_INIT = &quot;onFormInit&quot;,
  ON_FORM_MOUNT = &quot;onFormMount&quot;,
  ON_FORM_UNMOUNT = &quot;onFormUnmount&quot;,
  ON_FORM_INPUT_CHANGE = &quot;onFormInputChange&quot;,
  ON_FORM_VALUES_CHANGE = &quot;onFormValuesChange&quot;,
  ON_FORM_INITIAL_VALUES_CHANGE = &quot;onFormInitialValuesChange&quot;,
  ON_FORM_SUBMIT = &quot;onFormSubmit&quot;,
  ON_FORM_RESET = &quot;onFormReset&quot;,
  ON_FORM_SUBMIT_START = &quot;onFormSubmitStart&quot;,
  ON_FORM_SUBMITTING = &quot;onFormSubmitting&quot;,
  ON_FORM_SUBMIT_END = &quot;onFormSubmitEnd&quot;,
  ON_FORM_SUBMIT_VALIDATE_START = &quot;onFormSubmitValidateStart&quot;,
  ON_FORM_SUBMIT_VALIDATE_SUCCESS = &quot;onFormSubmitValidateSuccess&quot;,
  ON_FORM_SUBMIT_VALIDATE_FAILED = &quot;onFormSubmitValidateFailed&quot;,
  ON_FORM_SUBMIT_VALIDATE_END = &quot;onFormSubmitValidateEnd&quot;,
  ON_FORM_SUBMIT_SUCCESS = &quot;onFormSubmitSuccess&quot;,
  ON_FORM_SUBMIT_FAILED = &quot;onFormSubmitFailed&quot;,
  ON_FORM_VALIDATE_START = &quot;onFormValidateStart&quot;,
  ON_FORM_VALIDATING = &quot;onFormValidating&quot;,
  ON_FORM_VALIDATE_SUCCESS = &quot;onFormValidateSuccess&quot;,
  ON_FORM_VALIDATE_FAILED = &quot;onFormValidateFailed&quot;,
  ON_FORM_VALIDATE_END = &quot;onFormValidateEnd&quot;,
  ON_FORM_GRAPH_CHANGE = &quot;onFormGraphChange&quot;,
  ON_FORM_LOADING = &quot;onFormLoading&quot;,
  /**
   * Field LifeCycle
   **/
  ON_FIELD_INIT = &quot;onFieldInit&quot;,
  ON_FIELD_FOCUS = &quot;onFieldFocus&quot;,
  ON_FIELD_BLUR = &quot;onFieldBlur&quot;,
  ON_FIELD_INPUT_VALUE_CHANGE = &quot;onFieldInputValueChange&quot;,
  ON_FIELD_VALUE_CHANGE = &quot;onFieldValueChange&quot;,
  ON_FIELD_INITIAL_VALUE_CHANGE = &quot;onFieldInitialValueChange&quot;,
  ON_FIELD_SUBMIT = &quot;onFieldSubmit&quot;,
  ON_FIELD_SUBMIT_START = &quot;onFieldSubmitStart&quot;,
  ON_FIELD_SUBMITTING = &quot;onFieldSubmitting&quot;,
  ON_FIELD_SUBMIT_END = &quot;onFieldSubmitEnd&quot;,
  ON_FIELD_SUBMIT_VALIDATE_START = &quot;onFieldSubmitValidateStart&quot;,
  ON_FIELD_SUBMIT_VALIDATE_SUCCESS = &quot;onFieldSubmitValidateSuccess&quot;,
  ON_FIELD_SUBMIT_VALIDATE_FAILED = &quot;onFieldSubmitValidateFailed&quot;,
  ON_FIELD_SUBMIT_VALIDATE_END = &quot;onFieldSubmitValidateEnd&quot;,
  ON_FIELD_SUBMIT_SUCCESS = &quot;onFieldSubmitSuccess&quot;,
  ON_FIELD_SUBMIT_FAILED = &quot;onFieldSubmitFailed&quot;,
  ON_FIELD_VALIDATE_START = &quot;onFieldValidateStart&quot;,
  ON_FIELD_VALIDATING = &quot;onFieldValidating&quot;,
  ON_FIELD_VALIDATE_SUCCESS = &quot;onFieldValidateSuccess&quot;,
  ON_FIELD_VALIDATE_FAILED = &quot;onFieldValidateFailed&quot;,
  ON_FIELD_VALIDATE_END = &quot;onFieldValidateEnd&quot;,
  ON_FIELD_LOADING = &quot;onFieldLoading&quot;,
  ON_FIELD_RESET = &quot;onFieldReset&quot;,
  ON_FIELD_MOUNT = &quot;onFieldMount&quot;,
  ON_FIELD_UNMOUNT = &quot;onFieldUnmount&quot;
}</code></pre></details><details class="api-symbol"><summary><code>onFieldBlur</code> · Fonction</summary><pre><code>onFieldBlur(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2491">Extrait du test</a></strong><pre><code>onFieldBlur(&#39;name&#39;, (field) =&gt; changes.push(field.active))</code></pre></details><details class="api-symbol"><summary><code>onFieldChange</code> · Fonction</summary><pre><code>onFieldChange(pattern, callback?)

Paramètres
  pattern: FormPathPattern
  callback?: (field: GeneralField, form: Form) =&gt; void

Retour
void

onFieldChange(pattern, watches, callback?)

Paramètres
  pattern: FormPathPattern
  watches: (keyof IFieldState)[]
  callback?: (field: GeneralField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L379">Extrait du test</a></strong><pre><code>onFieldChange(&#39;aa&#39;, [&#39;value&#39;], (target) =&gt; {
          if (isVoidField(target)) return
          reactiveText.value = target.value
        })</code></pre></details><details class="api-symbol"><summary><code>onFieldFocus</code> · Fonction</summary><pre><code>onFieldFocus(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2490">Extrait du test</a></strong><pre><code>onFieldFocus(&#39;name&#39;, (field) =&gt; changes.push(field.active))</code></pre></details><details class="api-symbol"><summary><code>onFieldInit</code> · Fonction</summary><pre><code>onFieldInit(pattern, callback?)

Paramètres
  pattern: FormPathPattern
  callback?: (field: GeneralField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L331">Extrait du test</a></strong><pre><code>onFieldInit(&#39;aa&#39;, fieldInit)</code></pre></details><details class="api-symbol"><summary><code>onFieldInitialValueChange</code> · Fonction</summary><pre><code>onFieldInitialValueChange(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L357">Extrait du test</a></strong><pre><code>onFieldInitialValueChange(&#39;aa&#39;, fieldInitialValueChange)</code></pre></details><details class="api-symbol"><summary><code>onFieldInputValueChange</code> · Fonction</summary><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>onFieldInputValueChange(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L359">Extrait du test</a></strong><pre><code>onFieldInputValueChange(&#39;aa&#39;, fieldInputValueChange)</code></pre></details><details class="api-symbol"><summary><code>onFieldLoading</code> · Fonction</summary><pre><code>onFieldLoading(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldMount</code> · Fonction</summary><pre><code>onFieldMount(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: GeneralField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L332">Extrait du test</a></strong><pre><code>onFieldMount(&#39;aa&#39;, fieldMount)</code></pre></details><details class="api-symbol"><summary><code>onFieldReact</code> · Fonction</summary><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>onFieldReact(pattern, callback?)

Paramètres
  pattern: FormPathPattern
  callback?: (field: GeneralField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1962">Extrait du test</a></strong><pre><code>onFieldReact(&#39;obj.input1&#39;, (field) =&gt; {
          field.pattern = &#39;disabled&#39;
        })</code></pre></details><details class="api-symbol"><summary><code>onFieldReset</code> · Fonction</summary><pre><code>onFieldReset(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmit</code> · Fonction</summary><pre><code>onFieldSubmit(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitEnd</code> · Fonction</summary><pre><code>onFieldSubmitEnd(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitFailed</code> · Fonction</summary><pre><code>onFieldSubmitFailed(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitStart</code> · Fonction</summary><pre><code>onFieldSubmitStart(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitSuccess</code> · Fonction</summary><pre><code>onFieldSubmitSuccess(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateEnd</code> · Fonction</summary><pre><code>onFieldSubmitValidateEnd(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateFailed</code> · Fonction</summary><pre><code>onFieldSubmitValidateFailed(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateStart</code> · Fonction</summary><pre><code>onFieldSubmitValidateStart(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldSubmitValidateSuccess</code> · Fonction</summary><pre><code>onFieldSubmitValidateSuccess(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldUnmount</code> · Fonction</summary><pre><code>onFieldUnmount(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: GeneralField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L333">Extrait du test</a></strong><pre><code>onFieldUnmount(&#39;aa&#39;, fieldUnmount)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateEnd</code> · Fonction</summary><pre><code>onFieldValidateEnd(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L424">Extrait du test</a></strong><pre><code>onFieldValidateEnd(&#39;aa&#39;, validateEnd)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateFailed</code> · Fonction</summary><pre><code>onFieldValidateFailed(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L425">Extrait du test</a></strong><pre><code>onFieldValidateFailed(&#39;aa&#39;, validateFailed)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateStart</code> · Fonction</summary><pre><code>onFieldValidateStart(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L423">Extrait du test</a></strong><pre><code>onFieldValidateStart(&#39;aa&#39;, validateStart)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidateSuccess</code> · Fonction</summary><pre><code>onFieldValidateSuccess(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L426">Extrait du test</a></strong><pre><code>onFieldValidateSuccess(&#39;aa&#39;, validateSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFieldValidating</code> · Fonction</summary><pre><code>onFieldValidating(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFieldValueChange</code> · Fonction</summary><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>onFieldValueChange(pattern, callback)

Paramètres
  pattern: FormPathPattern
  callback: (field: DataField, form: Form) =&gt; void

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>onFieldValueChange(&#39;city&#39;, (city) =&gt; console.log(city.value))</code></pre></details><details class="api-symbol"><summary><code>onFormGraphChange</code> · Fonction</summary><pre><code>onFormGraphChange(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFormInit</code> · Fonction</summary><pre><code>onFormInit(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L49">Extrait du test</a></strong><pre><code>onFormInit(init)</code></pre></details><details class="api-symbol"><summary><code>onFormInitialValuesChange</code> · Fonction</summary><pre><code>onFormInitialValuesChange(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L489">Extrait du test</a></strong><pre><code>onFormInitialValuesChange(initialValuesChange)</code></pre></details><details class="api-symbol"><summary><code>onFormInputChange</code> · Fonction</summary><pre><code>onFormInputChange(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L96">Extrait du test</a></strong><pre><code>onFormInputChange(inputChange)</code></pre></details><details class="api-symbol"><summary><code>onFormLoading</code> · Fonction</summary><pre><code>onFormLoading(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre></details><details class="api-symbol"><summary><code>onFormMount</code> · Fonction</summary><pre><code>onFormMount(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L50">Extrait du test</a></strong><pre><code>onFormMount(mount)</code></pre></details><details class="api-symbol"><summary><code>onFormReact</code> · Fonction</summary><pre><code>onFormReact(callback?)

Paramètres
  callback?: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L123">Extrait du test</a></strong><pre><code>onFormReact((form) =&gt; {
          if (form.values.aa) {
            react()
          }
        })</code></pre></details><details class="api-symbol"><summary><code>onFormReset</code> · Fonction</summary><pre><code>onFormReset(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L156">Extrait du test</a></strong><pre><code>onFormReset(reset)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmit</code> · Fonction</summary><pre><code>onFormSubmit(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L192">Extrait du test</a></strong><pre><code>onFormSubmit(submit)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitEnd</code> · Fonction</summary><pre><code>onFormSubmitEnd(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L193">Extrait du test</a></strong><pre><code>onFormSubmitEnd(submitEnd)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitFailed</code> · Fonction</summary><pre><code>onFormSubmitFailed(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L194">Extrait du test</a></strong><pre><code>onFormSubmitFailed(submitFailed)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitStart</code> · Fonction</summary><pre><code>onFormSubmitStart(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L191">Extrait du test</a></strong><pre><code>onFormSubmitStart(submitStart)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitSuccess</code> · Fonction</summary><pre><code>onFormSubmitSuccess(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L195">Extrait du test</a></strong><pre><code>onFormSubmitSuccess(submitSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateEnd</code> · Fonction</summary><pre><code>onFormSubmitValidateEnd(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L199">Extrait du test</a></strong><pre><code>onFormSubmitValidateEnd(submitValidateEnd)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateFailed</code> · Fonction</summary><pre><code>onFormSubmitValidateFailed(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L197">Extrait du test</a></strong><pre><code>onFormSubmitValidateFailed(submitValidateFailed)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateStart</code> · Fonction</summary><pre><code>onFormSubmitValidateStart(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L196">Extrait du test</a></strong><pre><code>onFormSubmitValidateStart(submitValidateStart)</code></pre></details><details class="api-symbol"><summary><code>onFormSubmitValidateSuccess</code> · Fonction</summary><pre><code>onFormSubmitValidateSuccess(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L198">Extrait du test</a></strong><pre><code>onFormSubmitValidateSuccess(submitValidateSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFormUnmount</code> · Fonction</summary><pre><code>onFormUnmount(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L51">Extrait du test</a></strong><pre><code>onFormUnmount(unmount)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateEnd</code> · Fonction</summary><pre><code>onFormValidateEnd(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L246">Extrait du test</a></strong><pre><code>onFormValidateEnd(validateEnd)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateFailed</code> · Fonction</summary><pre><code>onFormValidateFailed(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L247">Extrait du test</a></strong><pre><code>onFormValidateFailed(validateFailed)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateStart</code> · Fonction</summary><pre><code>onFormValidateStart(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L245">Extrait du test</a></strong><pre><code>onFormValidateStart(validateStart)</code></pre></details><details class="api-symbol"><summary><code>onFormValidateSuccess</code> · Fonction</summary><pre><code>onFormValidateSuccess(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L248">Extrait du test</a></strong><pre><code>onFormValidateSuccess(validateSuccess)</code></pre></details><details class="api-symbol"><summary><code>onFormValuesChange</code> · Fonction</summary><pre><code>onFormValuesChange(callback)

Paramètres
  callback: (form: Form) =&gt; void

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L488">Extrait du test</a></strong><pre><code>onFormValuesChange(valuesChange)</code></pre></details><details class="api-symbol"><summary><code>registerValidateFormats</code> · Fonction</summary><pre><code>registerValidateFormats(formats)

Paramètres
  formats: IRegistryFormats

Retour
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateLocale</code> · Fonction</summary><pre><code>registerValidateLocale(locale)

Paramètres
  locale: IRegistryLocales

Retour
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateMessageTemplateEngine</code> · Fonction</summary><pre><code>registerValidateMessageTemplateEngine(template)

Paramètres
  template: (message: ValidatorFunctionResponse, context: any) =&gt; any

Retour
void</code></pre></details><details class="api-symbol"><summary><code>registerValidateRules</code> · Fonction</summary><pre><code>registerValidateRules(rules)

Paramètres
  rules: IRegistryRules

Retour
void</code></pre></details><details class="api-symbol"><summary><code>setValidateLanguage</code> · Fonction</summary><pre><code>setValidateLanguage(lang)

Paramètres
  lang: string

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>setValidateLanguage(&#39;fr&#39;)</code></pre></details><details class="api-symbol"><summary><code>useEffectForm</code> · Fonction</summary><pre><code>useEffectForm()

Paramètres
  Aucun

Retour
Form&lt;any&gt;</code></pre></details><h3 id="class-arrayfield" tabindex="-1"><code>ArrayField</code> <a class="header-anchor" href="#class-arrayfield" aria-label="Permalink to &quot;\`ArrayField\` {#class-arrayfield}&quot;">​</a></h3><p>Méthodes héritées de <a href="#class-field"><code>Field</code></a></p><details class="api-symbol"><summary><code>ArrayField</code> · Instance</summary><p>Utilisez form.createArrayField({ name }) pour des lignes répétées. Ses méthodes maintiennent la correspondance entre valeurs et adresses des champs.</p><pre><code>ArrayField extends Field&lt;Decorator, Component, any, any[]&gt;
displayName: string;
get inputOperation(): ArrayInputOperation;</code></pre></details><details class="api-symbol"><summary><code>arrayField.push</code> · Méthode</summary><p>Ajoute les lignes à la fin. Attendez la fin de l’opération avant de rechercher le nouvel indice.</p><pre><code>arrayField.push(...items)

Paramètres
  ...items: any[]

Retour
Promise&lt;void&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await rows.push({ amount: 40 })</code></pre></details><details class="api-symbol"><summary><code>arrayField.pop</code> · Méthode</summary><p>Retire la dernière ligne. Contrôlez la longueur avant l’appel si une ligne doit rester.</p><pre><code>arrayField.pop()

Paramètres
  Aucun

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L39">Extrait du test</a></strong><pre><code>array.pop()</code></pre></details><details class="api-symbol"><summary><code>arrayField.insert</code> · Méthode</summary><p>Insère à l’indice indiqué, compté depuis zéro, sans écraser la ligne en place.</p><pre><code>arrayField.insert(index, ...items)

Paramètres
  index: number
  ...items: any[]

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L245">Extrait du test</a></strong><pre><code>await lines.insert(0, { unit: 10 })</code></pre></details><details class="api-symbol"><summary><code>arrayField.remove</code> · Méthode</summary><p>Supprime la ligne à l’indice indiqué. Les lignes suivantes remontent d’une position.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>arrayField.remove(index)

Paramètres
  index: number

Retour
Promise&lt;void&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await rows.remove(1)</code></pre></details><details class="api-symbol"><summary><code>arrayField.shift</code> · Méthode</summary><p>Retire la première ligne. La deuxième passe à l’indice zéro.</p><pre><code>arrayField.shift()

Paramètres
  Aucun

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L49">Extrait du test</a></strong><pre><code>array.shift()</code></pre></details><details class="api-symbol"><summary><code>arrayField.unshift</code> · Méthode</summary><p>Insère avant la première ligne et décale les adresses des champs existants.</p><pre><code>arrayField.unshift(...items)

Paramètres
  ...items: any[]

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L41">Extrait du test</a></strong><pre><code>array.unshift({ cc: 33 })</code></pre></details><details class="api-symbol"><summary><code>arrayField.move</code> · Méthode</summary><p>Déplace une ligne entre deux indices comptés à partir de zéro. Attendez la fin du déplacement avant de lire les champs à destination.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>arrayField.move(fromIndex, toIndex)

Paramètres
  fromIndex: number
  toIndex: number

Retour
Promise&lt;void&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await rows.move(1, 0)</code></pre></details><details class="api-symbol"><summary><code>arrayField.spliceValue</code> · Méthode</summary><p>Remplace deux lignes à partir de l’indice un par un élément. Utilisez insert ou remove pour une opération simple.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>arrayField.spliceValue(startIndex, deleteCount, items?)

Paramètres
  startIndex: number
  deleteCount: number
  items?: any[]

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/rules/src/__tests__/aggregates.spec.ts#L87">Extrait du test</a></strong><pre><code>lines.spliceValue(0, lines.value.length)</code></pre></details><details class="api-symbol"><summary><code>arrayField.moveValue</code> · Méthode</summary><p>Place la troisième ligne en tête. Relancez la recherche des adresses après le déplacement.</p><pre><code>arrayField.moveValue(fromIndex, toIndex)

Paramètres
  fromIndex: number
  toIndex: number

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>arrayField.moveValue(2, 0)</code></pre></details><details class="api-symbol"><summary><code>arrayField.moveUp</code> · Méthode</summary><p>Remonte d’une place. La première ligne passe en dernière position.</p><pre><code>arrayField.moveUp(index)

Paramètres
  index: number

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L53">Extrait du test</a></strong><pre><code>array.moveUp(1)</code></pre></details><details class="api-symbol"><summary><code>arrayField.moveDown</code> · Méthode</summary><p>Descend d’une place. La dernière ligne passe en première position.</p><pre><code>arrayField.moveDown(index)

Paramètres
  index: number

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L51">Extrait du test</a></strong><pre><code>array.moveDown(0)</code></pre></details><h3 id="class-field" tabindex="-1"><code>Field</code> <a class="header-anchor" href="#class-field" aria-label="Permalink to &quot;\`Field\` {#class-field}&quot;">​</a></h3><details class="api-symbol"><summary><code>Field</code> · Instance</summary><p>Utilisez form.createField({ name }) pour une valeur simple. Son chemin désigne la valeur dans form.values.</p><pre><code>Field extends BaseField&lt;Decorator, Component, TextType&gt;
displayName: string;
props: IFieldProps&lt;Decorator, Component, TextType, ValueType&gt;;
loading: boolean;
validating: boolean;
submitting: boolean;
active: boolean;
visited: boolean;
selfModified: boolean;
modified: boolean;
inputValue: ValueType;
inputValues: any[];
dataSource: FieldDataSource;
validator: FieldValidator;
feedbacks: IFieldFeedback[];
caches: IFieldCaches;
requests: IFieldRequests;
get selfErrors(): FeedbackMessage;
get errors(): IFormFeedback[];
get selfWarnings(): FeedbackMessage;
get warnings(): IFormFeedback[];
get selfSuccesses(): FeedbackMessage;
get successes(): IFormFeedback[];
get selfValid(): boolean;
get valid(): boolean;
get selfInvalid(): boolean;
get invalid(): boolean;
get value(): ValueType;
get initialValue(): ValueType;
get required(): boolean;
get validateStatus(): &quot;error&quot; | &quot;success&quot; | &quot;warning&quot; | &quot;validating&quot;;
set required(required: boolean);
set value(value: ValueType);
set initialValue(initialValue: ValueType);
set selfErrors(messages: FeedbackMessage);
set selfWarnings(messages: FeedbackMessage);
set selfSuccesses(messages: FeedbackMessage);</code></pre></details><details class="api-symbol"><summary><code>field.setDataSource</code> · Méthode</summary><p>Fournit les choix au contrôle. Enregistrez le code sélectionné séparément dans la valeur du champ.</p><pre><code>field.setDataSource(dataSource?)

Paramètres
  dataSource?: FieldDataSource

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-sources.spec.ts#L110">Extrait du test</a></strong><pre><code>field.setDataSource(original)</code></pre></details><details class="api-symbol"><summary><code>field.setFeedback</code> · Méthode</summary><p>Regroupe les messages par gravité et code. Passez une liste vide pour effacer ce groupe.</p><pre><code>field.setFeedback(feedback?)

Paramètres
  feedback?: IFieldFeedback

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.setFeedback({ type: &#39;error&#39;, code: &#39;stock&#39;, messages: [&#39;Stock épuisé&#39;] })</code></pre></details><details class="api-symbol"><summary><code>field.setSelfErrors</code> · Méthode</summary><p>Signale une erreur bloquante sur ce champ. Les messages des enfants restent associés à leurs champs.</p><pre><code>field.setSelfErrors(messages?)

Paramètres
  messages?: FeedbackMessage

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.setSelfErrors([&#39;Code invalide&#39;])</code></pre></details><details class="api-symbol"><summary><code>field.setSelfWarnings</code> · Méthode</summary><p>Affiche un avertissement local sans déclencher d’erreur de validation.</p><pre><code>field.setSelfWarnings(messages?)

Paramètres
  messages?: FeedbackMessage

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.setSelfWarnings([&#39;Stock faible&#39;])</code></pre></details><details class="api-symbol"><summary><code>field.setSelfSuccesses</code> · Méthode</summary><p>Affiche une confirmation locale. Effacez-la quand la valeur vérifiée change.</p><pre><code>field.setSelfSuccesses(messages?)

Paramètres
  messages?: FeedbackMessage

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.setSelfSuccesses([&#39;OK&#39;])</code></pre></details><details class="api-symbol"><summary><code>field.setValidator</code> · Méthode</summary><p>Remplace la configuration de validation. Appelez validate pour vérifier immédiatement la saisie.</p><pre><code>field.setValidator(validator?)

Paramètres
  validator?: FieldValidator

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1866">Extrait du test</a></strong><pre><code>field.setValidator([validator1, validator2, validator3])</code></pre></details><details class="api-symbol"><summary><code>field.setValidatorRule</code> · Méthode</summary><p>Modifie une contrainte par son nom en conservant les autres règles.</p><pre><code>field.setValidatorRule(name, value)

Paramètres
  name: string
  value: any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L547">Extrait du test</a></strong><pre><code>field1.setValidatorRule(&#39;format&#39;, &#39;phone&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setRequired</code> · Méthode</summary><p>Rend une valeur vide invalide au prochain contrôle du caractère obligatoire.</p><pre><code>field.setRequired(required?)

Paramètres
  required?: boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.setRequired(true)</code></pre></details><details class="api-symbol"><summary><code>field.setValue</code> · Méthode</summary><p>Définit la valeur par programmation. Utilisez onInput pour les modifications utilisateur.</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>field.setValue(value?)

Paramètres
  value?: ValueType

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.setValue(&#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setInitialValue</code> · Méthode</summary><p>Modifie la référence de réinitialisation. Utilisez setValue pour la saisie courante.</p><pre><code>field.setInitialValue(initialValue?)

Paramètres
  initialValue?: ValueType

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L264">Extrait du test</a></strong><pre><code>ccc.setInitialValue(&#39;123&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setLoading</code> · Méthode</summary><p>Signale un chargement à la vue. Rétablissez false dans finally même en cas d’échec.</p><pre><code>field.setLoading(loading?)

Paramètres
  loading?: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L311">Extrait du test</a></strong><pre><code>field.setLoading(true)</code></pre></details><details class="api-symbol"><summary><code>field.setValidating</code> · Méthode</summary><p>Indique qu’un contrôle personnalisé est en cours. Appelez validate pour exécuter les règles enregistrées.</p><pre><code>field.setValidating(validating?)

Paramètres
  validating?: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L296">Extrait du test</a></strong><pre><code>field.setValidating(true)</code></pre></details><details class="api-symbol"><summary><code>field.setSubmitting</code> · Méthode</summary><p>Signale aux contrôles une soumission en cours. L’application doit encore envoyer la requête.</p><pre><code>field.setSubmitting(submitting?)

Paramètres
  submitting?: boolean

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.setSubmitting(true)</code></pre></details><details class="api-symbol"><summary><code>field.setState</code> · Méthode</summary><p>Applique plusieurs changements dans un rappel qui reçoit l’état modifiable.</p><pre><code>field.setState(setter)

Paramètres
  setter: (state: P) =&gt; void

Retour
void

field.setState(setter)

Paramètres
  setter: Partial&lt;P&gt;

Retour
void

field.setState()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L507">Extrait du test</a></strong><pre><code>field.setState((state) =&gt; {
      state.value = &#39;123&#39;
    })</code></pre></details><details class="api-symbol"><summary><code>field.getState</code> · Méthode</summary><p>Lit l’état à travers un rappel. Ici seule la visibilité est renvoyée.</p><pre><code>field.getState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Paramètres
  getter: Getter

Retour
ReturnType&lt;Getter&gt;

field.getState()

Paramètres
  Aucun

Retour
P</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L45">Extrait du test</a></strong><pre><code>normal.getState()</code></pre></details><details class="api-symbol"><summary><code>field.onInput</code> · Méthode</summary><p>Traite une saisie utilisateur, marque le champ modifié et lance les contrôles associés.</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>field.onInput(...args)

Paramètres
  ...args: any[]

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/document-data.spec.ts#L61">Extrait du test</a></strong><pre><code>await first.onInput(25)</code></pre></details><details class="api-symbol"><summary><code>field.onFocus</code> · Méthode</summary><p>Signale l’entrée dans le contrôle pour que le modèle suive l’interaction active.</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>field.onFocus(...args)

Paramètres
  ...args: any[]

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2497">Extrait du test</a></strong><pre><code>await field.onFocus()</code></pre></details><details class="api-symbol"><summary><code>field.onBlur</code> · Méthode</summary><p>Signale la perte de focus et déclenche les contrôles associés.</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>field.onBlur(...args)

Paramètres
  ...args: any[]

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2496">Extrait du test</a></strong><pre><code>await field.onBlur()</code></pre></details><details class="api-symbol"><summary><code>field.validate</code> · Méthode</summary><p>Lance la validation du champ. Attendez son résultat avant de passer à l’étape suivante.</p><pre><code>field.validate(triggerType?)

Paramètres
  triggerType?: ValidatorTriggerType

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L437">Extrait du test</a></strong><pre><code>await field.validate()</code></pre></details><details class="api-symbol"><summary><code>field.submit</code> · Méthode</summary><p>Valide avant de transmettre la valeur au rappel de sauvegarde.</p><pre><code>field.submit&lt;T&gt;(onSubmit?)

Paramètres
  onSubmit?: (values: any) =&gt; Promise&lt;T&gt; | void

Retour
Promise&lt;T&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1658">Extrait du test</a></strong><pre><code>await childForm.submit(onSubmit)</code></pre></details><details class="api-symbol"><summary><code>field.reset</code> · Méthode</summary><p>Rétablit la valeur initiale et réinitialise l’état de saisie du champ.</p><pre><code>field.reset(options?)

Paramètres
  options?: IFieldResetOptions

Retour
Promise&lt;void&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L888">Extrait du test</a></strong><pre><code>await array.reset()</code></pre></details><details class="api-symbol"><summary><code>field.queryFeedbacks</code> · Méthode</summary><p>Sélectionne les messages par gravité pour construire un récapitulatif sans les effacer.</p><pre><code>field.queryFeedbacks(search?)

Paramètres
  search?: ISearchFeedback

Retour
IFieldFeedback[]</code></pre><strong>Exemple d’appel</strong><pre><code>field.queryFeedbacks({ type: &#39;error&#39; })</code></pre></details><details class="api-symbol"><summary><code>field.modify</code> · Méthode</summary><p>Marque le champ comme modifié sans fournir de nouvelle valeur.</p><pre><code>field.modify()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.modify()</code></pre></details><details class="api-symbol"><summary><code>field.locate</code> · Méthode</summary><p>Calcule l’adresse du modèle et le chemin de données. À la création, laissez cette tâche à la fabrique.</p><pre><code>field.locate(address)

Paramètres
  address: FormPathPattern

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1927">Extrait du test</a></strong><pre><code>input.locate(&#39;select&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setTitle</code> · Méthode</summary><p>Modifie le libellé affiché en conservant l’adresse du champ.</p><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>field.setTitle(title?)

Paramètres
  title?: TextType

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L182">Extrait du test</a></strong><pre><code>source.setTitle(&#39;Updated&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setDescription</code> · Méthode</summary><p>Modifie le texte d’aide accessible au décorateur indépendamment des messages de validation.</p><pre><code>field.setDescription(description?)

Paramètres
  description?: TextType

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L911">Extrait du test</a></strong><pre><code>aa.setDescription(&#39;This is AAA&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setDisplay</code> · Méthode</summary><p>Masque la vue en conservant ses données. Le mode visible rétablit l’affichage.</p><pre><code>field.setDisplay(type?)

Paramètres
  type?: FieldDisplayTypes

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L317">Extrait du test</a></strong><pre><code>field.setDisplay(&#39;none&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setPattern</code> · Méthode</summary><p>Passe en lecture seule et garde la valeur disponible à l’affichage.</p><pre><code>field.setPattern(type?)

Paramètres
  type?: FieldPatternTypes

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1052">Extrait du test</a></strong><pre><code>form.query(&#39;entries&#39;).take().setPattern(&#39;readOnly&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setComponent</code> · Méthode</summary><p>Choisit le composant de rendu et ses propriétés initiales. Enregistrez son nom dans la couche de rendu.</p><pre><code>field.setComponent&lt;C extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Paramètres
  component?: C
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L314">Extrait du test</a></strong><pre><code>field.setComponent(component)</code></pre></details><details class="api-symbol"><summary><code>field.setComponentProps</code> · Méthode</summary><p>Fusionne les propriétés avec celles du contrôle en conservant les autres clés.</p><pre><code>field.setComponentProps&lt;ComponentProps extends object = {}&gt;(props?)

Paramètres
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1669">Extrait du test</a></strong><pre><code>form
      .query(&#39;home&#39;)
      .take()
      .setComponentProps({ autocomplete: true, provider: &#39;alternate&#39; })</code></pre></details><details class="api-symbol"><summary><code>field.setDecorator</code> · Méthode</summary><p>Choisit le conteneur qui affiche le libellé et les messages autour du contrôle.</p><pre><code>field.setDecorator&lt;D extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Paramètres
  component?: D
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L332">Extrait du test</a></strong><pre><code>field.setDecorator(component)</code></pre></details><details class="api-symbol"><summary><code>field.setDecoratorProps</code> · Méthode</summary><p>Modifie les options du conteneur indépendamment des propriétés du contrôle.</p><pre><code>field.setDecoratorProps&lt;ComponentProps extends object = {}&gt;(props?)

Paramètres
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L335">Extrait du test</a></strong><pre><code>field.setDecoratorProps({
    hello: &#39;world&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>field.setData</code> · Méthode</summary><p>Associe des métadonnées applicatives au modèle. Relisez-les dans field.data.</p><pre><code>field.setData(data)

Paramètres
  data: any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L977">Extrait du test</a></strong><pre><code>aa.setData(&#39;This is data&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.setContent</code> · Méthode</summary><p>Fournit le contenu à afficher indépendamment des valeurs du formulaire.</p><pre><code>field.setContent(content)

Paramètres
  content: any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L978">Extrait du test</a></strong><pre><code>aa.setContent(&#39;This is Content&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.onInit</code> · Méthode</summary><p>Signale l’initialisation aux effets. La création du modèle appelle normalement ce point d’entrée.</p><pre><code>field.onInit()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.onInit()</code></pre></details><details class="api-symbol"><summary><code>field.onMount</code> · Méthode</summary><p>Signale le montage de la vue. Prévoyez onUnmount dans une liaison personnalisée.</p><pre><code>field.onMount()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L81">Extrait du test</a></strong><pre><code>source.onMount()</code></pre></details><details class="api-symbol"><summary><code>field.onUnmount</code> · Méthode</summary><p>Prévient les abonnés au cycle de vie lors du retrait de la vue.</p><pre><code>field.onUnmount()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-sources.spec.ts#L201">Extrait du test</a></strong><pre><code>field.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>field.query</code> · Méthode</summary><p>Résout un sélecteur relatif depuis cette adresse. Utilisez take pour lire le premier résultat.</p><pre><code>field.query(pattern)

Paramètres
  pattern: FormPathPattern | RegExp

Retour
Query</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reactions.spec.ts#L197">Extrait du test</a></strong><pre><code>target.query(path)</code></pre></details><details class="api-symbol"><summary><code>field.notify</code> · Méthode</summary><p>Publie un événement nommé avec ses données pour les abonnés. Modifiez les valeurs séparément.</p><pre><code>field.notify(type, payload?)

Paramètres
  type: LifeCycleTypes
  payload?: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>field.notify(&#39;address:updated&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>field.dispose</code> · Méthode</summary><p>Exécute les fonctions de nettoyage et retire les effets associés au champ.</p><pre><code>field.dispose()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L62">Extrait du test</a></strong><pre><code>note.dispose()</code></pre></details><details class="api-symbol"><summary><code>field.destroy</code> · Méthode</summary><p>Retire le modèle du champ. Passez false pour conserver sa valeur après suppression.</p><pre><code>field.destroy(forceClear?)

Paramètres
  forceClear?: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L96">Extrait du test</a></strong><pre><code>source.destroy()</code></pre></details><details class="api-symbol"><summary><code>field.match</code> · Méthode</summary><p>Vérifie si ce champ correspond au sélecteur avant de traiter un événement partagé.</p><pre><code>field.match(pattern)

Paramètres
  pattern: FormPathPattern

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L791">Extrait du test</a></strong><pre><code>aa.match(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>field.inject</code> · Méthode</summary><p>Enregistre des actions sous des noms utilisables avec invoke.</p><pre><code>field.inject(actions)

Paramètres
  actions: IFieldActions

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L116">Extrait du test</a></strong><pre><code>city.inject({ focus: fn })</code></pre></details><details class="api-symbol"><summary><code>field.invoke</code> · Méthode</summary><p>Appelle une action injectée au préalable. Les arguments suivants sont transmis au gestionnaire.</p><pre><code>field.invoke(name, ...args)

Paramètres
  name: string
  ...args: any[]

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2324">Extrait du test</a></strong><pre><code>aa.invoke(&#39;test&#39;)</code></pre></details><h3 id="class-form" tabindex="-1"><code>Form</code> <a class="header-anchor" href="#class-form" aria-label="Permalink to &quot;\`Form\` {#class-form}&quot;">​</a></h3><details class="api-symbol"><summary><code>Form</code> · Instance</summary><p>Récupérez l’instance avec createForm(). Partagez-la entre les champs et le fournisseur Vue d’un même formulaire.</p><pre><code>Form
displayName: string;
id: string;
initialized: boolean;
validating: boolean;
submitting: boolean;
loading: boolean;
modified: boolean;
pattern: FormPatternTypes;
display: FormDisplayTypes;
values: ValueType;
initialValues: ValueType;
mounted: boolean;
unmounted: boolean;
props: IFormProps&lt;ValueType&gt;;
heart: Heart;
graph: Graph;
fields: IFormFields;
requests: IFormRequests;
indexes: Record&lt;string, string&gt;;
disposers: (() =&gt; void)[];
get valid(): boolean;
get invalid(): boolean;
get errors(): IFormFeedback[];
get warnings(): IFormFeedback[];
get successes(): IFormFeedback[];
get lifecycles(): LifeCycle&lt;any&gt;[];
get hidden(): boolean;
get visible(): boolean;
set hidden(hidden: boolean);
set visible(visible: boolean);
get editable(): boolean;
set editable(editable: boolean);
get readOnly(): boolean;
set readOnly(readOnly: boolean);
get disabled(): boolean;
set disabled(disabled: boolean);
get readPretty(): boolean;
set readPretty(readPretty: boolean);</code></pre></details><details class="api-symbol"><summary><code>form.createField</code> · Méthode</summary><p>Enregistre le champ et renvoie son modèle. Dans un groupe, donnez un nom relatif au chemin basePath.</p><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>form.createField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Paramètres
  props: IFieldFactoryProps&lt;Decorator, Component&gt;

Retour
Field&lt;Decorator, Component&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const field = form.createField({ name: &#39;city&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.createArrayField</code> · Méthode</summary><p>Enregistre une liste. Utilisez ses opérations pour synchroniser les adresses des enfants.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>form.createArrayField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Paramètres
  props: IFieldFactoryProps&lt;Decorator, Component&gt;

Retour
ArrayField&lt;Decorator, Component&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const rows = form.createArrayField({ name: &#39;rows&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.createObjectField</code> · Méthode</summary><p>Crée un modèle de réponses imbriquées sous une clé commune.</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>form.createObjectField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Paramètres
  props: IFieldFactoryProps&lt;Decorator, Component&gt;

Retour
ObjectField&lt;Decorator, Component&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const contact = form.createObjectField({ name: &#39;contact&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.createVoidField</code> · Méthode</summary><p>Enregistre un nœud de disposition qui regroupe les champs sans ajouter de clé au chemin de données.</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>form.createVoidField&lt;Decorator extends JSXComponent, Component extends JSXComponent&gt;(props)

Paramètres
  props: IVoidFieldFactoryProps&lt;Decorator, Component&gt;

Retour
VoidField&lt;Decorator, Component&gt;</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L264">Extrait du test</a></strong><pre><code>form.createVoidField({ name: &#39;layout&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.setValues</code> · Méthode</summary><p>State operation model *</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>form.setValues(values, strategy?)

Paramètres
  values: any
  strategy?: IFormMergeStrategy

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/data-model/src/__tests__/translation-sync.spec.ts#L70">Extrait du test</a></strong><pre><code>preview.document.value.form.setValues({ city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.setInitialValues</code> · Méthode</summary><p>Définit les valeurs utilisées lors des prochaines réinitialisations après chargement d’un document.</p><p><a href="#usage-2">Écrire sans perdre les autres valeurs</a></p><pre><code>form.setInitialValues(initialValues, strategy?)

Paramètres
  initialValues: any
  strategy?: IFormMergeStrategy

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L80">Extrait du test</a></strong><pre><code>form.setInitialValues({
    aa: &#39;321&#39;,
    bb: &#39;123&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>form.setValuesIn</code> · Méthode</summary><p>Écrit une valeur au chemin donné. Relisez-la avec getValuesIn en utilisant le même chemin.</p><pre><code>form.setValuesIn(pattern, value)

Paramètres
  pattern: FormPathPattern
  value: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.setValuesIn(&#39;city&#39;, &#39;Tours&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.deleteValuesIn</code> · Méthode</summary><p>Supprime une clé des réponses courantes. Sa valeur initiale reste disponible pour la réinitialisation.</p><pre><code>form.deleteValuesIn(pattern)

Paramètres
  pattern: FormPathPattern

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L239">Extrait du test</a></strong><pre><code>form.deleteValuesIn(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.existValuesIn</code> · Méthode</summary><p>Teste la présence du chemin avant de fournir une valeur par défaut. Une chaîne vide reste une valeur.</p><pre><code>form.existValuesIn(pattern)

Paramètres
  pattern: FormPathPattern

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L241">Extrait du test</a></strong><pre><code>form.existValuesIn(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.getValuesIn</code> · Méthode</summary><p>Lit une réponse imbriquée même avant montage du contrôle.</p><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>form.getValuesIn(pattern)

Paramètres
  pattern: FormPathPattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>form.getValuesIn(&#39;rows.0.amount&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setInitialValuesIn</code> · Méthode</summary><p>Définit la valeur de réinitialisation pour un chemin. Utilisez setValuesIn pour modifier la valeur courante.</p><pre><code>form.setInitialValuesIn(pattern, initialValue)

Paramètres
  pattern: FormPathPattern
  initialValue: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.setInitialValuesIn(&#39;address.city&#39;, &#39;Paris&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.deleteInitialValuesIn</code> · Méthode</summary><p>Supprime la référence de réinitialisation à ce chemin indépendamment des réponses courantes.</p><pre><code>form.deleteInitialValuesIn(pattern)

Paramètres
  pattern: FormPathPattern

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L240">Extrait du test</a></strong><pre><code>form.deleteInitialValuesIn(&#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.existInitialValuesIn</code> · Méthode</summary><p>Vérifie si le document initial contient la clé avant de modifier sa valeur par défaut.</p><pre><code>form.existInitialValuesIn(pattern)

Paramètres
  pattern: FormPathPattern

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L242">Extrait du test</a></strong><pre><code>form.existInitialValuesIn(&#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.getInitialValuesIn</code> · Méthode</summary><p>Lit la référence de réinitialisation à comparer avec getValuesIn au même chemin.</p><pre><code>form.getInitialValuesIn(pattern)

Paramètres
  pattern: FormPathPattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>form.getInitialValuesIn(&#39;address.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setLoading</code> · Méthode</summary><p>Signale un chargement à la vue. Rétablissez false dans finally même en cas d’échec.</p><pre><code>form.setLoading(loading)

Paramètres
  loading: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L169">Extrait du test</a></strong><pre><code>form.setLoading(true)</code></pre></details><details class="api-symbol"><summary><code>form.setSubmitting</code> · Méthode</summary><p>Signale aux contrôles une soumission en cours. L’application doit encore envoyer la requête.</p><pre><code>form.setSubmitting(submitting)

Paramètres
  submitting: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L247">Extrait du test</a></strong><pre><code>form.setSubmitting(true)</code></pre></details><details class="api-symbol"><summary><code>form.setValidating</code> · Méthode</summary><p>Indique qu’un contrôle personnalisé est en cours. Appelez validate pour exécuter les règles enregistrées.</p><pre><code>form.setValidating(validating)

Paramètres
  validating: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L253">Extrait du test</a></strong><pre><code>form.setValidating(true)</code></pre></details><details class="api-symbol"><summary><code>form.setDisplay</code> · Méthode</summary><p>Masque la vue en conservant ses données. Le mode visible rétablit l’affichage.</p><pre><code>form.setDisplay(display)

Paramètres
  display: FormDisplayTypes

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/form.spec.ts#L144">Extrait du test</a></strong><pre><code>form.setDisplay(&#39;none&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setPattern</code> · Méthode</summary><p>Passe en lecture seule et garde la valeur disponible à l’affichage.</p><pre><code>form.setPattern(pattern)

Paramètres
  pattern: FormPatternTypes

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-vue/src/__tests__/materials.spec.ts#L309">Extrait du test</a></strong><pre><code>form.setPattern(&#39;readPretty&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.addEffects</code> · Méthode</summary><p>Regroupe les abonnements sous un identifiant stable. Passez-le à removeEffects pour désabonner le groupe.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>form.addEffects(id, effects)

Paramètres
  id: any
  effects: IFormProps[&quot;effects&quot;]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.addEffects(&#39;trip&#39;, () =&gt; {
  onFieldValueChange(&#39;city&#39;, (city) =&gt; console.log(city.value))
})</code></pre></details><details class="api-symbol"><summary><code>form.removeEffects</code> · Méthode</summary><p>Retire le groupe d’effets avec la clé fournie à addEffects.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>form.removeEffects(id)

Paramètres
  id: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.removeEffects(&#39;trip&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.setEffects</code> · Méthode</summary><p>Remplace les effets principaux. Utilisez addEffects pour un groupe que vous souhaitez retirer séparément.</p><pre><code>form.setEffects(effects)

Paramètres
  effects: IFormProps[&quot;effects&quot;]

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L283">Extrait du test</a></strong><pre><code>form.setEffects(() =&gt; {
    onFieldValueChange(&#39;aa&#39;, valueChange2)
  })</code></pre></details><details class="api-symbol"><summary><code>form.clearErrors</code> · Méthode</summary><p>Efface les erreurs des champs de données correspondants. La prochaine validation peut les recréer.</p><pre><code>form.clearErrors(pattern?)

Paramètres
  pattern?: FormPathPattern

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.clearErrors(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.clearWarnings</code> · Méthode</summary><p>Efface les avertissements des champs ciblés en conservant les erreurs.</p><pre><code>form.clearWarnings(pattern?)

Paramètres
  pattern?: FormPathPattern

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.clearWarnings(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.clearSuccesses</code> · Méthode</summary><p>Retire les confirmations après modification sans réinitialiser les réponses.</p><pre><code>form.clearSuccesses(pattern?)

Paramètres
  pattern?: FormPathPattern

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.clearSuccesses(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.query</code> · Méthode</summary><p>Sélectionne les modèles enregistrés correspondant au chemin. Relancez la recherche après modification des lignes.</p><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>form.query(pattern)

Paramètres
  pattern: FormPathPattern

Retour
Query</code></pre><strong>Exemple d’appel</strong><pre><code>form.query(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.queryFeedbacks</code> · Méthode</summary><p>Sélectionne les messages par gravité pour construire un récapitulatif sans les effacer.</p><pre><code>form.queryFeedbacks(search)

Paramètres
  search: ISearchFeedback

Retour
IFormFeedback[]</code></pre><strong>Exemple d’appel</strong><pre><code>form.queryFeedbacks({ type: &#39;error&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.notify</code> · Méthode</summary><p>Publie un événement nommé avec ses données pour les abonnés. Modifiez les valeurs séparément.</p><pre><code>form.notify(type, payload?)

Paramètres
  type: string
  payload?: any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L107">Extrait du test</a></strong><pre><code>form.notify(&#39;yyy&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.subscribe</code> · Méthode</summary><p>Conservez l’identifiant numérique retourné et passez-le à unsubscribe en quittant la vue.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>form.subscribe(subscriber?)

Paramètres
  subscriber?: HeartSubscriber

Retour
number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L357">Extrait du test</a></strong><pre><code>const id = form.subscribe(subscribe)</code></pre></details><details class="api-symbol"><summary><code>form.unsubscribe</code> · Méthode</summary><p>Passez l’identifiant renvoyé par subscribe pour arrêter un seul écouteur.</p><p><a href="#usage-4">Abonnements et champs répétés</a></p><pre><code>form.unsubscribe(id)

Paramètres
  id: number

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L364">Extrait du test</a></strong><pre><code>form.unsubscribe(id)</code></pre></details><details class="api-symbol"><summary><code>form.onInit</code> · Méthode</summary><p>Signale l’initialisation aux effets. La création du modèle appelle normalement ce point d’entrée.</p><pre><code>form.onInit()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.onInit()</code></pre></details><details class="api-symbol"><summary><code>form.onMount</code> · Méthode</summary><p>Signale le montage de la vue. Prévoyez onUnmount dans une liaison personnalisée.</p><pre><code>form.onMount()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.onMount()</code></pre></details><details class="api-symbol"><summary><code>form.onUnmount</code> · Méthode</summary><p>Prévient les abonnés au cycle de vie lors du retrait de la vue.</p><pre><code>form.onUnmount()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L214">Extrait du test</a></strong><pre><code>form.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>form.setState</code> · Méthode</summary><p>Applique plusieurs changements dans un rappel qui reçoit l’état modifiable.</p><pre><code>form.setState(setter)

Paramètres
  setter: (state: P) =&gt; void

Retour
void

form.setState(setter)

Paramètres
  setter: Partial&lt;P&gt;

Retour
void

form.setState()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L372">Extrait du test</a></strong><pre><code>form.setState((state) =&gt; {
    state.pattern = &#39;disabled&#39;
    state.values = { aa: 123 }
  })</code></pre></details><details class="api-symbol"><summary><code>form.getState</code> · Méthode</summary><p>Lit l’état à travers un rappel. Ici seule la visibilité est renvoyée.</p><pre><code>form.getState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Paramètres
  getter: Getter

Retour
ReturnType&lt;Getter&gt;

form.getState()

Paramètres
  Aucun

Retour
P</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L87">Extrait du test</a></strong><pre><code>form.getState()</code></pre></details><details class="api-symbol"><summary><code>form.setFormState</code> · Méthode</summary><p>Applique plusieurs changements dans un rappel qui reçoit l’état modifiable.</p><pre><code>form.setFormState(setter)

Paramètres
  setter: (state: P) =&gt; void

Retour
void

form.setFormState(setter)

Paramètres
  setter: Partial&lt;P&gt;

Retour
void

form.setFormState()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L383">Extrait du test</a></strong><pre><code>form.setFormState((state) =&gt; {
    state.pattern = &#39;readOnly&#39;
    state.values = { bb: 321 }
  })</code></pre></details><details class="api-symbol"><summary><code>form.getFormState</code> · Méthode</summary><p>Lit l’état à travers un rappel. Ici seule la visibilité est renvoyée.</p><pre><code>form.getFormState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Paramètres
  getter: Getter

Retour
ReturnType&lt;Getter&gt;

form.getFormState()

Paramètres
  Aucun

Retour
P</code></pre><strong>Exemple d’appel</strong><pre><code>form.getFormState(state =&gt; state.visible)</code></pre></details><details class="api-symbol"><summary><code>form.setFieldState</code> · Méthode</summary><p>Sélectionne les champs par motif et applique un état partiel ou un rappel à chaque correspondance.</p><pre><code>form.setFieldState(pattern, setter)

Paramètres
  pattern: FieldMatchPattern
  setter: (state: IFieldState) =&gt; void

Retour
void

form.setFieldState(pattern, setter)

Paramètres
  pattern: FieldMatchPattern
  setter: Partial&lt;IFieldState&gt;

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>form.setFieldState(&#39;city&#39;, { title: &#39;Destination&#39; })</code></pre></details><details class="api-symbol"><summary><code>form.getFieldState</code> · Méthode</summary><p>Lit une propriété du modèle ciblé. Interrogez directement les valeurs pour les données sans modèle.</p><pre><code>form.getFieldState&lt;Getter extends (state: IGeneralFieldState) =&gt; any&gt;(pattern, getter)

Paramètres
  pattern: FieldMatchPattern
  getter: Getter

Retour
ReturnType&lt;Getter&gt;

form.getFieldState(pattern)

Paramètres
  pattern: FieldMatchPattern

Retour
IGeneralFieldState</code></pre><strong>Exemple d’appel</strong><pre><code>form.getFieldState(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.getFormGraph</code> · Méthode</summary><p>Capture les états des champs pour les restaurer avec setFormGraph.</p><pre><code>form.getFormGraph()

Paramètres
  Aucun

Retour
IFormGraph</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/graph.spec.ts#L31">Extrait du test</a></strong><pre><code>const graph = form.getFormGraph()</code></pre></details><details class="api-symbol"><summary><code>form.setFormGraph</code> · Méthode</summary><p>Restaure un graphe précédemment capturé. Utilisez setValues pour un document contenant uniquement les réponses.</p><pre><code>form.setFormGraph(graph)

Paramètres
  graph: IFormGraph

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/graph.spec.ts#L33">Extrait du test</a></strong><pre><code>form.setFormGraph(graph)</code></pre></details><details class="api-symbol"><summary><code>form.clearFormGraph</code> · Méthode</summary><p>Retire les modèles ciblés et conserve les valeurs quand forceClear est désactivé.</p><pre><code>form.clearFormGraph(pattern?, forceClear?)

Paramètres
  pattern?: FormPathPattern
  forceClear?: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1406">Extrait du test</a></strong><pre><code>form.clearFormGraph(&#39;parent&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.validate</code> · Méthode</summary><p>Attendez la fin de la validation. Omettez le motif pour contrôler tous les champs. Traitez le rejet de la promesse dans le code appelant.</p><p><a href="#usage-3">Validation, soumission et retour en arrière</a></p><pre><code>form.validate(pattern?)

Paramètres
  pattern?: FormPathPattern

Retour
Promise&lt;void&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await form.validate(&#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>form.submit</code> · Méthode</summary><p>Valide le formulaire puis appelle onSubmit avec les valeurs. La promesse transmet le résultat de la soumission.</p><p><a href="#usage-3">Validation, soumission et retour en arrière</a></p><pre><code>form.submit&lt;T&gt;(onSubmit?)

Paramètres
  onSubmit?: (values: ValueType) =&gt; Promise&lt;T&gt; | void

Retour
Promise&lt;T&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await form.submit(async (values) =&gt; JSON.stringify(values))</code></pre></details><details class="api-symbol"><summary><code>form.reset</code> · Méthode</summary><p>Rétablit la valeur initiale du champ ciblé en conservant les autres champs.</p><p><a href="#usage-3">Validation, soumission et retour en arrière</a></p><pre><code>form.reset(pattern?, options?)

Paramètres
  pattern?: FormPathPattern
  options?: IFieldResetOptions

Retour
Promise&lt;void&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await form.reset(&#39;city&#39;)</code></pre></details><h3 id="class-formpath" tabindex="-1"><code>FormPath</code> <a class="header-anchor" href="#class-formpath" aria-label="Permalink to &quot;\`FormPath\` {#class-formpath}&quot;">​</a></h3><details class="api-symbol"><summary><code>FormPath</code> · Classe</summary><pre><code>FormPath
entire: string | RegExp;
segments: Segments;
isMatchPattern: boolean;
isWildMatchPattern: boolean;
isRegExp: boolean;
haveRelativePattern: boolean;
haveExcludePattern: boolean;
matchScore: number;
tree: Node;
get length(): number;</code></pre></details><details class="api-symbol"><summary><code>new FormPath</code> · Constructeur</summary><pre><code>new FormPath(input, base?)

Paramètres
  input: Pattern
  base?: Pattern

Retour
FormPath</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L462">Extrait du test</a></strong><pre><code>const path = new Path(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.toString</code> · Méthode</summary><p>Lit le chemin complet pour les journaux ou comme clé d’adresse.</p><pre><code>formPath.toString()

Paramètres
  Aucun

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>path.toString()</code></pre></details><details class="api-symbol"><summary><code>formPath.toArr</code> · Méthode</summary><p>Copie les segments. Modifier le tableau laisse le chemin intact.</p><pre><code>formPath.toArr()

Paramètres
  Aucun

Retour
(string | number)[]</code></pre><strong>Exemple d’appel</strong><pre><code>path.toArr()</code></pre></details><details class="api-symbol"><summary><code>formPath.concat</code> · Méthode</summary><p>Construit un nouveau chemin descendant à partir d’une base sans joker.</p><pre><code>formPath.concat(...args)

Paramètres
  ...args: Pattern[]

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>const second = Path.parse(&#39;stops&#39;).concat(1, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.slice</code> · Méthode</summary><p>Conserve les deux premiers segments dans un nouveau chemin. La borne finale est exclue.</p><pre><code>formPath.slice(start?, end?)

Paramètres
  start?: number
  end?: number

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>second.slice(0, 2)</code></pre></details><details class="api-symbol"><summary><code>formPath.push</code> · Méthode</summary><p>Construit un nouveau chemin descendant à partir d’une base sans joker.</p><pre><code>formPath.push(...items)

Paramètres
  ...items: Pattern[]

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L503">Extrait du test</a></strong><pre><code>path.push(&#39;d&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.pop</code> · Méthode</summary><p>Renvoie un chemin sans son dernier segment en conservant l’original.</p><pre><code>formPath.pop()

Paramètres
  Aucun

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L504">Extrait du test</a></strong><pre><code>path.pop()</code></pre></details><details class="api-symbol"><summary><code>formPath.splice</code> · Méthode</summary><p>Remplace le deuxième segment dans une copie pour cibler une autre ligne.</p><pre><code>formPath.splice(start, deleteCount?, ...items)

Paramètres
  start: number
  deleteCount?: number
  ...items: Array&lt;string | number&gt;

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L505">Extrait du test</a></strong><pre><code>path.splice(0, 1)</code></pre></details><details class="api-symbol"><summary><code>formPath.forEach</code> · Méthode</summary><p>Parcourt les segments de la racine à la feuille, indices numériques compris.</p><pre><code>formPath.forEach(callback)

Paramètres
  callback: (key: string | number) =&gt; any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L508">Extrait du test</a></strong><pre><code>path.forEach((p) =&gt; (key += p + &#39;_&#39;))</code></pre></details><details class="api-symbol"><summary><code>formPath.map</code> · Méthode</summary><p>Renvoie un tableau contenant une transformation par segment.</p><pre><code>formPath.map(callback)

Paramètres
  callback: (key: string | number) =&gt; any

Retour
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L510">Extrait du test</a></strong><pre><code>path.map((p) =&gt; p)</code></pre></details><details class="api-symbol"><summary><code>formPath.reduce</code> · Méthode</summary><p>Combine les segments de gauche à droite avec un accumulateur initial explicite.</p><pre><code>formPath.reduce&lt;T&gt;(callback, initial)

Paramètres
  callback: (buf: T, item: string | number, index: number) =&gt; T
  initial: T

Retour
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L511">Extrait du test</a></strong><pre><code>path.reduce((str, p) =&gt; str + p, &#39;&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.parent</code> · Méthode</summary><p>Renvoie un chemin sans son dernier segment en conservant l’original.</p><pre><code>formPath.parent()

Paramètres
  Aucun

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>path.parent()</code></pre></details><details class="api-symbol"><summary><code>formPath.includes</code> · Méthode</summary><p>Teste un préfixe du chemin concret. Une occurrence au milieu ne suffit pas.</p><pre><code>formPath.includes(pattern)

Paramètres
  pattern: Pattern

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/traverse.spec.ts#L72">Extrait du test</a></strong><pre><code>FormPath.parse(path).includes(&#39;dd.mm&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.transform</code> · Méthode</summary><p>Passe les segments retenus comme arguments séparés du rappel et renvoie son résultat.</p><pre><code>formPath.transform&lt;T&gt;(regexp, callback)

Paramètres
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Retour
T | string</code></pre><strong>Exemple d’appel</strong><pre><code>formPath.transform(/^[0-9]+$/, (...ids) =&gt; ids)</code></pre></details><details class="api-symbol"><summary><code>formPath.match</code> · Méthode</summary><p>Compare une adresse concrète avec un motif. Deux motifs à jokers ne peuvent être comparés.</p><pre><code>formPath.match(pattern)

Paramètres
  pattern: Pattern

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>path.match(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.matchAliasGroup</code> · Méthode</summary><p>Teste l’adresse structurelle et son alias de données pour un sélecteur groupé.</p><pre><code>formPath.matchAliasGroup(name, alias)

Paramètres
  name: Pattern
  alias: Pattern

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/match.spec.ts#L53">Extrait du test</a></strong><pre><code>pattern.matchAliasGroup(&#39;aa&#39;, &#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.existIn</code> · Méthode</summary><p>Teste la présence de la clé avant écriture, même si sa valeur vaut false.</p><pre><code>formPath.existIn(source?, start?)

Paramètres
  source?: any
  start?: number | Path

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>path.existIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.getIn</code> · Méthode</summary><p>Suit ce chemin dans l’objet fourni. Une clé absente donne undefined.</p><pre><code>formPath.getIn(source?)

Paramètres
  source?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.getIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.setIn</code> · Méthode</summary><p>Écrit dans l’objet fourni à ce chemin. Copiez-le avant pour isoler un brouillon.</p><pre><code>formPath.setIn(source?, value?)

Paramètres
  source?: any
  value?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.setIn(order, &#39;Paris&#39;)</code></pre></details><details class="api-symbol"><summary><code>formPath.deleteIn</code> · Méthode</summary><p>Supprime la propriété ciblée directement dans l’objet source.</p><pre><code>formPath.deleteIn(source?)

Paramètres
  source?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.deleteIn(order)</code></pre></details><details class="api-symbol"><summary><code>formPath.ensureIn</code> · Méthode</summary><p>Fournit une valeur de repli au chemin courant et conserve les réponses existantes.</p><pre><code>formPath.ensureIn(source?, defaults?)

Paramètres
  source?: any
  defaults?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.ensureIn(order, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.match</code> · Méthode statique</summary><p>Construit un prédicat réutilisable sur les adresses concrètes des champs.</p><pre><code>FormPath.match(pattern)

Paramètres
  pattern: Pattern

Retour
{
    (target: any): boolean;
    path: Path;
    [isMatcher]: boolean;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L465">Extrait du test</a></strong><pre><code>const matchPath = Path.match(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.isPathPattern</code> · Méthode statique</summary><p>Reconnaît les représentations de motifs acceptées avant analyse sans vérifier l’existence du champ.</p><pre><code>FormPath.isPathPattern(target)

Paramètres
  target: any

Retour
target is Pattern</code></pre><strong>Exemple d’appel</strong><pre><code>FormPath.isPathPattern(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.transform</code> · Méthode statique</summary><p>Filtre les segments par expression régulière et renvoie le résultat du rappel.</p><pre><code>FormPath.transform&lt;T&gt;(pattern, regexp, callback)

Paramètres
  pattern: Pattern
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>FormPath.transform(&#39;users.2.city&#39;, /[0-9]/, id =&gt; Number(id))</code></pre></details><details class="api-symbol"><summary><code>FormPath.parse</code> · Méthode statique</summary><p>Prépare un chemin réutilisable pour plusieurs lectures dans des objets différents.</p><pre><code>FormPath.parse(path?, base?)

Paramètres
  path?: Pattern
  base?: Pattern

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>const path = Path.parse(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.getIn</code> · Méthode statique</summary><p>Lit une réponse imbriquée sans créer les objets intermédiaires manquants.</p><pre><code>FormPath.getIn(source, pattern)

Paramètres
  source: any
  pattern: Pattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.getIn(form.values, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.setIn</code> · Méthode statique</summary><p>Écrit directement dans l’objet source au chemin fourni.</p><pre><code>FormPath.setIn(source, pattern, value)

Paramètres
  source: any
  pattern: Pattern
  value: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.setIn(order, &#39;stops.0.city&#39;, &#39;Lille&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.deleteIn</code> · Méthode statique</summary><p>Supprime une clé imbriquée en conservant les propriétés voisines.</p><pre><code>FormPath.deleteIn(source, pattern)

Paramètres
  source: any
  pattern: Pattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.deleteIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.existIn</code> · Méthode statique</summary><p>Teste l’existence du chemin avant de décider de l’initialiser.</p><pre><code>FormPath.existIn(source, pattern, start?)

Paramètres
  source: any
  pattern: Pattern
  start?: number | Path

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>Path.existIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>FormPath.ensureIn</code> · Méthode statique</summary><p>Initialise un chemin manquant sans écraser une ville déjà renseignée.</p><pre><code>FormPath.ensureIn(source, pattern, defaultValue?)

Paramètres
  source: any
  pattern: Pattern
  defaultValue?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.ensureIn(order, &#39;stops.0.city&#39;, &#39;Tours&#39;)</code></pre></details><h3 id="class-graph" tabindex="-1"><code>Graph</code> <a class="header-anchor" href="#class-graph" aria-label="Permalink to &quot;\`Graph\` {#class-graph}&quot;">​</a></h3><details class="api-symbol"><summary><code>Graph</code> · Instance</summary><pre><code>Graph
form: Form;</code></pre></details><details class="api-symbol"><summary><code>graph.getGraph</code> · Méthode</summary><p>Capture les états par adresse pour les restaurer dans la même structure.</p><pre><code>graph.getGraph()

Paramètres
  Aucun

Retour
IFormGraph</code></pre><strong>Exemple d’appel</strong><pre><code>graph.getGraph()</code></pre></details><details class="api-symbol"><summary><code>graph.setGraph</code> · Méthode</summary><p>Applique au formulaire associé les états précédemment capturés.</p><pre><code>graph.setGraph(graph)

Paramètres
  graph: IFormGraph

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>graph.setGraph(savedGraph)</code></pre></details><h3 id="class-heart" tabindex="-1"><code>Heart</code> <a class="header-anchor" href="#class-heart" aria-label="Permalink to &quot;\`Heart\` {#class-heart}&quot;">​</a></h3><details class="api-symbol"><summary><code>Heart</code> · Instance</summary><pre><code>Heart extends Subscribable
lifecycles: LifeCycle&lt;Payload&gt;[];
outerLifecycles: Map&lt;any, LifeCycle&lt;Payload&gt;[]&gt;;
context: Context;</code></pre></details><details class="api-symbol"><summary><code>heart.buildLifeCycles</code> · Méthode</summary><p>Normalise les écouteurs avant de les associer à un groupe.</p><pre><code>heart.buildLifeCycles(lifecycles)

Paramètres
  lifecycles: LifeCycle[]

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>heart.buildLifeCycles([listener])</code></pre></details><details class="api-symbol"><summary><code>heart.addLifeCycles</code> · Méthode</summary><p>Enregistre un groupe sous une clé stable pour pouvoir le retirer séparément.</p><pre><code>heart.addLifeCycles(id, lifecycles?)

Paramètres
  id: any
  lifecycles?: LifeCycle[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>heart.addLifeCycles(&#39;preview&#39;, [listener])</code></pre></details><details class="api-symbol"><summary><code>heart.hasLifeCycles</code> · Méthode</summary><p>Interroge le registre des groupes externes pour éviter une double installation.</p><pre><code>heart.hasLifeCycles(id)

Paramètres
  id: any

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>heart.hasLifeCycles(&#39;preview&#39;)</code></pre></details><details class="api-symbol"><summary><code>heart.removeLifeCycles</code> · Méthode</summary><p>Détache le groupe indiqué. Les autres continuent à recevoir les événements.</p><pre><code>heart.removeLifeCycles(id)

Paramètres
  id: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>heart.removeLifeCycles(&#39;preview&#39;)</code></pre></details><details class="api-symbol"><summary><code>heart.setLifeCycles</code> · Méthode</summary><p>Remplace les écouteurs principaux en conservant les groupes nommés.</p><pre><code>heart.setLifeCycles(lifecycles?)

Paramètres
  lifecycles?: LifeCycle[]

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>heart.setLifeCycles([listener])</code></pre></details><details class="api-symbol"><summary><code>heart.publish</code> · Méthode</summary><p>Transmet l’événement aux écouteurs principaux et externes puis prévient les abonnés.</p><pre><code>heart.publish&lt;P, C&gt;(type, payload?, context?)

Paramètres
  type: any
  payload?: P
  context?: C

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/heart.spec.ts#L15">Extrait du test</a></strong><pre><code>heart.publish(&#39;event&#39;)</code></pre></details><details class="api-symbol"><summary><code>heart.clear</code> · Méthode</summary><p>Supprime les écouteurs principaux, groupes externes et abonnements en fin de vie.</p><pre><code>heart.clear()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/heart.spec.ts#L17">Extrait du test</a></strong><pre><code>heart.clear()</code></pre></details><details class="api-symbol"><summary><code>heart.subscribe</code> · Méthode</summary><p>Reçoit les prochaines notifications. Conservez la référence de l’abonnement pour le nettoyage.</p><pre><code>heart.subscribe(callback?)

Paramètres
  callback?: Subscriber&lt;Payload&gt;

Retour
number</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L532">Extrait du test</a></strong><pre><code>const handlerIdx = obj.subscribe(cb)</code></pre></details><details class="api-symbol"><summary><code>heart.unsubscribe</code> · Méthode</summary><p>Retire un abonnement avec l’identifiant obtenu à l’inscription.</p><pre><code>heart.unsubscribe(index?)

Paramètres
  index?: number

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L538">Extrait du test</a></strong><pre><code>obj.unsubscribe(handlerIdx)</code></pre></details><details class="api-symbol"><summary><code>heart.notify</code> · Méthode</summary><p>Transmet les données aux observateurs inscrits après la modification.</p><pre><code>heart.notify(payload?, silent?)

Paramètres
  payload?: Payload
  silent?: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/shared/src/__tests__/index.spec.ts#L534">Extrait du test</a></strong><pre><code>obj.notify({ key: &#39;val&#39; })</code></pre></details><h3 id="class-lifecycle" tabindex="-1"><code>LifeCycle</code> <a class="header-anchor" href="#class-lifecycle" aria-label="Permalink to &quot;\`LifeCycle\` {#class-lifecycle}&quot;">​</a></h3><details class="api-symbol"><summary><code>LifeCycle</code> · Instance</summary><pre><code>LifeCycle</code></pre></details><details class="api-symbol"><summary><code>lifeCycle.buildListener</code> · Méthode</summary><p>Prépare un écouteur à partir des arguments du constructeur avant la diffusion.</p><pre><code>lifeCycle.buildListener(params)

Paramètres
  params: any[]

Retour
(payload: {
    type: string;
    payload: Payload;
  }, ctx: any) =&gt; void</code></pre><strong>Exemple d’appel</strong><pre><code>lifeCycle.buildListener([&#39;save&#39;, onSave])</code></pre></details><details class="api-symbol"><summary><code>lifeCycle.notify</code> · Méthode</summary><p>Transmet les données et le contexte éventuel à l’écouteur correspondant.</p><pre><code>lifeCycle.notify&lt;Payload_1&gt;(type, payload?, ctx?)

Paramètres
  type: any
  payload?: Payload_1
  ctx?: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>lifeCycle.notify(&#39;save&#39;, form.values)</code></pre></details><h3 id="class-objectfield" tabindex="-1"><code>ObjectField</code> <a class="header-anchor" href="#class-objectfield" aria-label="Permalink to &quot;\`ObjectField\` {#class-objectfield}&quot;">​</a></h3><p>Méthodes héritées de <a href="#class-field"><code>Field</code></a></p><details class="api-symbol"><summary><code>ObjectField</code> · Instance</summary><p>Créez un groupe avec form.createObjectField({ name }). Les valeurs des enfants sont des propriétés du même objet.</p><pre><code>ObjectField extends Field&lt;Decorator, Component, any, Record&lt;string, any&gt;&gt;
displayName: string;</code></pre></details><details class="api-symbol"><summary><code>objectField.addProperty</code> · Méthode</summary><p>Inscrit la valeur d’une propriété dans l’objet avant de connecter son contrôle.</p><pre><code>objectField.addProperty(key, value)

Paramètres
  key: string
  value: any

Retour
Promise&lt;void&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await contact.addProperty(&#39;email&#39;, &#39;alice@example.org&#39;)</code></pre></details><details class="api-symbol"><summary><code>objectField.removeProperty</code> · Méthode</summary><p>Supprime la clé enfant au lieu d’enregistrer une chaîne vide.</p><pre><code>objectField.removeProperty(key)

Paramètres
  key: string

Retour
Promise&lt;void&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>await contact.removeProperty(&#39;email&#39;)</code></pre></details><details class="api-symbol"><summary><code>objectField.existProperty</code> · Méthode</summary><p>Vérifie la présence de la propriété dans l’objet avant de l’ajouter.</p><pre><code>objectField.existProperty(key)

Paramètres
  key: string

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>contact.existProperty(&#39;email&#39;)</code></pre></details><h3 id="class-query" tabindex="-1"><code>Query</code> <a class="header-anchor" href="#class-query" aria-label="Permalink to &quot;\`Query\` {#class-query}&quot;">​</a></h3><details class="api-symbol"><summary><code>Query</code> · Instance</summary><p>Obtenez une requête avec form.query(pattern). Utilisez take() pour un champ ou map() pour toutes les correspondances.</p><pre><code>Query</code></pre></details><details class="api-symbol"><summary><code>query.take</code> · Méthode</summary><p>Renvoie le premier champ trouvé ou undefined en l’absence de correspondance. Un rappel permet d’en extraire une propriété.</p><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>query.take()

Paramètres
  Aucun

Retour
GeneralField | undefined

query.take&lt;Result&gt;(getter)

Paramètres
  getter: (field: GeneralField, address: FormPath) =&gt; Result

Retour
Result</code></pre><strong>Exemple d’appel</strong><pre><code>form.query(&#39;city&#39;).take()</code></pre></details><details class="api-symbol"><summary><code>query.map</code> · Méthode</summary><p>Renvoie un résultat par modèle trouvé. Une sélection vide donne un tableau vide.</p><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>query.map()

Paramètres
  Aucun

Retour
GeneralField[]

query.map&lt;Result&gt;(iterator?)

Paramètres
  iterator?: (field: GeneralField, address: FormPath) =&gt; Result

Retour
Result[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L319">Extrait du test</a></strong><pre><code>form.query(&#39;object.*&#39;).map((field) =&gt; field.path.toString())</code></pre></details><details class="api-symbol"><summary><code>query.forEach</code> · Méthode</summary><p>Parcourt les résultats pour exécuter une action. Utilisez map pour collecter les résultats.</p><p><a href="#usage-1">Créer le modèle et retrouver ses champs</a></p><pre><code>query.forEach&lt;Result&gt;(iterator)

Paramètres
  iterator: (field: GeneralField, address: FormPath) =&gt; Result

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>query.forEach(field =&gt; console.log(field.title))</code></pre></details><details class="api-symbol"><summary><code>query.reduce</code> · Méthode</summary><p>Cumule les résultats en une seule valeur. La valeur de départ couvre aussi une sélection vide.</p><pre><code>query.reduce&lt;Result&gt;(reducer, initial?)

Paramètres
  reducer: (value: Result, field: GeneralField, address: FormPath) =&gt; Result
  initial?: Result

Retour
Result</code></pre><strong>Exemple d’appel</strong><pre><code>query.reduce((count, field) =&gt; count + Number(field.visible), 0)</code></pre></details><details class="api-symbol"><summary><code>query.get</code> · Méthode</summary><p>Lit une propriété du premier champ trouvé. Une recherche vide donne undefined.</p><pre><code>query.get&lt;K extends keyof IGeneralFieldState&gt;(key)

Paramètres
  key: K

Retour
IGeneralFieldState[K]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L138">Extrait du test</a></strong><pre><code>form.query(&#39;aa&#39;).get(&#39;value&#39;)</code></pre></details><details class="api-symbol"><summary><code>query.getIn</code> · Méthode</summary><p>Lit une propriété imbriquée du premier modèle avec un chemin relatif à celui-ci.</p><pre><code>query.getIn(pattern?)

Paramètres
  pattern?: FormPathPattern

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/form.spec.ts#L347">Extrait du test</a></strong><pre><code>form.query(&#39;array&#39;).getIn(&#39;inputValue&#39;)</code></pre></details><details class="api-symbol"><summary><code>query.value</code> · Méthode</summary><p>Lit la réponse courante du premier résultat. Utilisez map pour parcourir toutes les lignes.</p><pre><code>query.value()

Paramètres
  Aucun

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/array.spec.ts#L780">Extrait du test</a></strong><pre><code>field.query(&#39;.aa&#39;).value()</code></pre></details><details class="api-symbol"><summary><code>query.initialValue</code> · Méthode</summary><p>Lit la valeur initiale du premier résultat pour la comparer à value().</p><pre><code>query.initialValue()

Paramètres
  Aucun

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>query.initialValue()</code></pre></details><h3 id="class-voidfield" tabindex="-1"><code>VoidField</code> <a class="header-anchor" href="#class-voidfield" aria-label="Permalink to &quot;\`VoidField\` {#class-voidfield}&quot;">​</a></h3><details class="api-symbol"><summary><code>VoidField</code> · Instance</summary><p>Utilisez form.createVoidField({ name }) pour la mise en page. Ses enfants conservent le chemin de données du groupe englobant.</p><pre><code>VoidField extends BaseField&lt;Decorator, Component, TextType&gt;
displayName: &#39;VoidField&#39;;
props: IVoidFieldProps&lt;Decorator, Component&gt;;</code></pre></details><details class="api-symbol"><summary><code>voidField.setState</code> · Méthode</summary><p>Applique plusieurs changements dans un rappel qui reçoit l’état modifiable.</p><pre><code>voidField.setState(setter)

Paramètres
  setter: (state: P) =&gt; void

Retour
void

voidField.setState(setter)

Paramètres
  setter: Partial&lt;P&gt;

Retour
void

voidField.setState()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/vue/src/__tests__/field.spec.ts#L507">Extrait du test</a></strong><pre><code>field.setState((state) =&gt; {
      state.value = &#39;123&#39;
    })</code></pre></details><details class="api-symbol"><summary><code>voidField.getState</code> · Méthode</summary><p>Lit l’état à travers un rappel. Ici seule la visibilité est renvoyée.</p><pre><code>voidField.getState&lt;Getter extends (state: P) =&gt; any&gt;(getter)

Paramètres
  getter: Getter

Retour
ReturnType&lt;Getter&gt;

voidField.getState()

Paramètres
  Aucun

Retour
P</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/externals.spec.ts#L63">Extrait du test</a></strong><pre><code>void_.getState()</code></pre></details><details class="api-symbol"><summary><code>voidField.locate</code> · Méthode</summary><p>Calcule l’adresse du modèle et le chemin de données. À la création, laissez cette tâche à la fabrique.</p><pre><code>voidField.locate(address)

Paramètres
  address: FormPathPattern

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L1927">Extrait du test</a></strong><pre><code>input.locate(&#39;select&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setTitle</code> · Méthode</summary><p>Modifie le libellé affiché en conservant l’adresse du champ.</p><pre><code>voidField.setTitle(title?)

Paramètres
  title?: TextType

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L182">Extrait du test</a></strong><pre><code>source.setTitle(&#39;Updated&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setDescription</code> · Méthode</summary><p>Modifie le texte d’aide accessible au décorateur indépendamment des messages de validation.</p><pre><code>voidField.setDescription(description?)

Paramètres
  description?: TextType

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L911">Extrait du test</a></strong><pre><code>aa.setDescription(&#39;This is AAA&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setDisplay</code> · Méthode</summary><p>Masque la vue en conservant ses données. Le mode visible rétablit l’affichage.</p><pre><code>voidField.setDisplay(type?)

Paramètres
  type?: FieldDisplayTypes

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/effects.spec.ts#L317">Extrait du test</a></strong><pre><code>field.setDisplay(&#39;none&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setPattern</code> · Méthode</summary><p>Passe en lecture seule et garde la valeur disponible à l’affichage.</p><pre><code>voidField.setPattern(type?)

Paramètres
  type?: FieldPatternTypes

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1052">Extrait du test</a></strong><pre><code>form.query(&#39;entries&#39;).take().setPattern(&#39;readOnly&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setComponent</code> · Méthode</summary><p>Choisit le composant de rendu et ses propriétés initiales. Enregistrez son nom dans la couche de rendu.</p><pre><code>voidField.setComponent&lt;C extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Paramètres
  component?: C
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L314">Extrait du test</a></strong><pre><code>field.setComponent(component)</code></pre></details><details class="api-symbol"><summary><code>voidField.setComponentProps</code> · Méthode</summary><p>Fusionne les propriétés avec celles du contrôle en conservant les autres clés.</p><pre><code>voidField.setComponentProps&lt;ComponentProps extends object = {}&gt;(props?)

Paramètres
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/shadcn-advanced-runtime/src/__tests__/schema-flow.spec.ts#L1669">Extrait du test</a></strong><pre><code>form
      .query(&#39;home&#39;)
      .take()
      .setComponentProps({ autocomplete: true, provider: &#39;alternate&#39; })</code></pre></details><details class="api-symbol"><summary><code>voidField.setDecorator</code> · Méthode</summary><p>Choisit le conteneur qui affiche le libellé et les messages autour du contrôle.</p><pre><code>voidField.setDecorator&lt;D extends JSXComponent, ComponentProps extends object = {}&gt;(component?, props?)

Paramètres
  component?: D
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L332">Extrait du test</a></strong><pre><code>field.setDecorator(component)</code></pre></details><details class="api-symbol"><summary><code>voidField.setDecoratorProps</code> · Méthode</summary><p>Modifie les options du conteneur indépendamment des propriétés du contrôle.</p><pre><code>voidField.setDecoratorProps&lt;ComponentProps extends object = {}&gt;(props?)

Paramètres
  props?: ComponentProps

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L335">Extrait du test</a></strong><pre><code>field.setDecoratorProps({
    hello: &#39;world&#39;,
  })</code></pre></details><details class="api-symbol"><summary><code>voidField.setData</code> · Méthode</summary><p>Associe des métadonnées applicatives au modèle. Relisez-les dans field.data.</p><pre><code>voidField.setData(data)

Paramètres
  data: any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L977">Extrait du test</a></strong><pre><code>aa.setData(&#39;This is data&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.setContent</code> · Méthode</summary><p>Fournit le contenu à afficher indépendamment des valeurs du formulaire.</p><pre><code>voidField.setContent(content)

Paramètres
  content: any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L978">Extrait du test</a></strong><pre><code>aa.setContent(&#39;This is Content&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.onInit</code> · Méthode</summary><p>Signale l’initialisation aux effets. La création du modèle appelle normalement ce point d’entrée.</p><pre><code>voidField.onInit()

Paramètres
  Aucun

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>voidField.onInit()</code></pre></details><details class="api-symbol"><summary><code>voidField.onMount</code> · Méthode</summary><p>Signale le montage de la vue. Prévoyez onUnmount dans une liaison personnalisée.</p><pre><code>voidField.onMount()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L81">Extrait du test</a></strong><pre><code>source.onMount()</code></pre></details><details class="api-symbol"><summary><code>voidField.onUnmount</code> · Méthode</summary><p>Prévient les abonnés au cycle de vie lors du retrait de la vue.</p><pre><code>voidField.onUnmount()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/reaction-sources.spec.ts#L201">Extrait du test</a></strong><pre><code>field.onUnmount()</code></pre></details><details class="api-symbol"><summary><code>voidField.query</code> · Méthode</summary><p>Résout un sélecteur relatif depuis cette adresse. Utilisez take pour lire le premier résultat.</p><pre><code>voidField.query(pattern)

Paramètres
  pattern: FormPathPattern | RegExp

Retour
Query</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/formivue-setters/src/__tests__/reactions.spec.ts#L197">Extrait du test</a></strong><pre><code>target.query(path)</code></pre></details><details class="api-symbol"><summary><code>voidField.notify</code> · Méthode</summary><p>Publie un événement nommé avec ses données pour les abonnés. Modifiez les valeurs séparément.</p><pre><code>voidField.notify(type, payload?)

Paramètres
  type: LifeCycleTypes
  payload?: any

Retour
void</code></pre><strong>Exemple d’appel</strong><pre><code>voidField.notify(&#39;address:updated&#39;, { city: &#39;Lyon&#39; })</code></pre></details><details class="api-symbol"><summary><code>voidField.dispose</code> · Méthode</summary><p>Exécute les fonctions de nettoyage et retire les effets associés au champ.</p><pre><code>voidField.dispose()

Paramètres
  Aucun

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L62">Extrait du test</a></strong><pre><code>note.dispose()</code></pre></details><details class="api-symbol"><summary><code>voidField.destroy</code> · Méthode</summary><p>Retire le modèle du champ. Passez false pour conserver sa valeur après suppression.</p><pre><code>voidField.destroy(forceClear?)

Paramètres
  forceClear?: boolean

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/declarative.spec.ts#L96">Extrait du test</a></strong><pre><code>source.destroy()</code></pre></details><details class="api-symbol"><summary><code>voidField.match</code> · Méthode</summary><p>Vérifie si ce champ correspond au sélecteur avant de traiter un événement partagé.</p><pre><code>voidField.match(pattern)

Paramètres
  pattern: FormPathPattern

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L791">Extrait du test</a></strong><pre><code>aa.match(&#39;aa&#39;)</code></pre></details><details class="api-symbol"><summary><code>voidField.inject</code> · Méthode</summary><p>Enregistre des actions sous des noms utilisables avec invoke.</p><pre><code>voidField.inject(actions)

Paramètres
  actions: IFieldActions

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/actions/src/__tests__/form.spec.ts#L116">Extrait du test</a></strong><pre><code>city.inject({ focus: fn })</code></pre></details><details class="api-symbol"><summary><code>voidField.invoke</code> · Méthode</summary><p>Appelle une action injectée au préalable. Les arguments suivants sont transmis au gestionnaire.</p><pre><code>voidField.invoke(name, ...args)

Paramètres
  name: string
  ...args: any[]

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/core/src/__tests__/field.spec.ts#L2324">Extrait du test</a></strong><pre><code>aa.invoke(&#39;test&#39;)</code></pre></details>`,305)])])}const h=t(o,[["render",n]]);export{u as __pageData,h as default};
