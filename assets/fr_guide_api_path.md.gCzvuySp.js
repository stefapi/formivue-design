import{_ as s,o as a,c as t,a2 as i}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue/path","description":"","frontmatter":{},"headers":[],"params":{"pkg":"path"},"relativePath":"fr/guide/api/path.md","filePath":"fr/guide/api/[pkg].md"}'),n={name:"fr/guide/api/path.md"};function r(p,e,o,l,h,d){return a(),t("div",null,[...e[0]||(e[0]=[i(`<h1 id="formivue-path" tabindex="-1">@formivue/path <a class="header-anchor" href="#formivue-path" aria-label="Permalink to &quot;@formivue/path&quot;">​</a></h1><p>Sélectionner les adresses de champs avec <code>Path</code> dans les requêtes.</p><h2 id="usage-1" tabindex="-1">Adresse de contrôle ou chemin de données <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Adresse de contrôle ou chemin de données {#usage-1}&quot;">​</a></h2><p><code>Path.parse</code> prépare un chemin que l’on peut réutiliser. Pour la ville du premier arrêt, <code>stops.0.city</code> désigne une valeur précise. <code>stops.*.city</code> sert à sélectionner plusieurs champs via <code>form.query</code>. Utilisez le chemin précis pour écrire dans un objet. Un élément purement visuel peut figurer dans l’adresse du contrôle sans figurer dans les valeurs.</p><p><code>Path.match</code> reçoit le motif et renvoie un prédicat à appliquer aux chemins candidats. Pour contrôler le rattachement de deux champs à une ligne, utilisez <code>path.parent</code> puis <code>path.toString</code>. Si une liste change d’ordre, recalculez le chemin numérique depuis la position courante de la ligne.</p><h2 id="usage-2" tabindex="-1">Mettre à jour un objet <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Mettre à jour un objet {#usage-2}&quot;">​</a></h2><p><code>Path.getIn</code> lit un objet à un chemin donné. <code>Path.existIn</code> permet de distinguer une clé absente d’une valeur fausse comme <code>0</code>. <code>Path.setIn</code> modifie l’objet fourni. Copiez les données au préalable si vous devez conserver un état de comparaison. <code>Path.deleteIn</code> supprime la propriété, ce qui peut changer le résultat d’une contrainte de présence.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Lisez la première ligne après modification via le formulaire. Les segments numériques désignent les positions du tableau. <code>Path.getIn(source, pattern)</code> lit une valeur. <code>Path.setIn</code> écrit dans l’objet fourni. La même classe est disponible sous le nom <code>FormPath</code> dans <code>@formivue/shared</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Path } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/path&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createForm } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/core&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> form</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createForm</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({ initialValues: { stops: [{ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] } })</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">form.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setValuesIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(form.values, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span></code></pre></div><h2 id="mise-en-pratique" tabindex="-1">Mise en pratique <a class="header-anchor" href="#mise-en-pratique" aria-label="Permalink to &quot;Mise en pratique&quot;">​</a></h2><p>Réutiliser un chemin pour lire, modifier et supprimer une valeur. Les méthodes statiques reçoivent séparément l’objet et le chemin.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Path } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/path&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> order</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { stops: [{ city: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> }] }</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> path</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toString</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(), path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toArr</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(), path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parent</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">().</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toString</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">existIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order)) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">getIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Paris&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">match</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">))</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">deleteIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">ensureIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lyon&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> second</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">parse</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">concat</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">1</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(second.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">slice</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">0</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">2</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">).</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">toString</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Lille&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">existIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)) Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">deleteIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Path.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">ensureIn</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(order, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;stops.0.city&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Tours&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span></code></pre></div><p><a href="./core.html"><code>@formivue/core</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-path-1" tabindex="-1"><code>@formivue/path</code> <a class="header-anchor" href="#formivue-path-1" aria-label="Permalink to &quot;\`@formivue/path\`&quot;">​</a></h2><h3 id="class-path" tabindex="-1"><code>Path</code> <a class="header-anchor" href="#class-path" aria-label="Permalink to &quot;\`Path\` {#class-path}&quot;">​</a></h3><details class="api-symbol"><summary><code>Path</code> · Classe</summary><pre><code>Path
entire: string | RegExp;
segments: Segments;
isMatchPattern: boolean;
isWildMatchPattern: boolean;
isRegExp: boolean;
haveRelativePattern: boolean;
haveExcludePattern: boolean;
matchScore: number;
tree: Node;
get length(): number;</code></pre></details><details class="api-symbol"><summary><code>new Path</code> · Constructeur</summary><pre><code>new Path(input, base?)

Paramètres
  input: Pattern
  base?: Pattern

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L462">Extrait du test</a></strong><pre><code>const path = new Path(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.toString</code> · Méthode</summary><p>Lit le chemin complet pour les journaux ou comme clé d’adresse.</p><p><a href="#usage-1">Adresse de contrôle ou chemin de données</a></p><pre><code>path.toString()

Paramètres
  Aucun

Retour
string</code></pre><strong>Exemple d’appel</strong><pre><code>path.toString()</code></pre></details><details class="api-symbol"><summary><code>path.toArr</code> · Méthode</summary><p>Copie les segments. Modifier le tableau laisse le chemin intact.</p><pre><code>path.toArr()

Paramètres
  Aucun

Retour
(string | number)[]</code></pre><strong>Exemple d’appel</strong><pre><code>path.toArr()</code></pre></details><details class="api-symbol"><summary><code>path.concat</code> · Méthode</summary><p>Construit un nouveau chemin descendant à partir d’une base sans joker.</p><pre><code>path.concat(...args)

Paramètres
  ...args: Pattern[]

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>const second = Path.parse(&#39;stops&#39;).concat(1, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.slice</code> · Méthode</summary><p>Conserve les deux premiers segments dans un nouveau chemin. La borne finale est exclue.</p><pre><code>path.slice(start?, end?)

Paramètres
  start?: number
  end?: number

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>second.slice(0, 2)</code></pre></details><details class="api-symbol"><summary><code>path.push</code> · Méthode</summary><p>Construit un nouveau chemin descendant à partir d’une base sans joker.</p><pre><code>path.push(...items)

Paramètres
  ...items: Pattern[]

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L503">Extrait du test</a></strong><pre><code>path.push(&#39;d&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.pop</code> · Méthode</summary><p>Renvoie un chemin sans son dernier segment en conservant l’original.</p><pre><code>path.pop()

Paramètres
  Aucun

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L504">Extrait du test</a></strong><pre><code>path.pop()</code></pre></details><details class="api-symbol"><summary><code>path.splice</code> · Méthode</summary><p>Remplace le deuxième segment dans une copie pour cibler une autre ligne.</p><pre><code>path.splice(start, deleteCount?, ...items)

Paramètres
  start: number
  deleteCount?: number
  ...items: Array&lt;string | number&gt;

Retour
Path</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L505">Extrait du test</a></strong><pre><code>path.splice(0, 1)</code></pre></details><details class="api-symbol"><summary><code>path.forEach</code> · Méthode</summary><p>Parcourt les segments de la racine à la feuille, indices numériques compris.</p><pre><code>path.forEach(callback)

Paramètres
  callback: (key: string | number) =&gt; any

Retour
void</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L508">Extrait du test</a></strong><pre><code>path.forEach((p) =&gt; (key += p + &#39;_&#39;))</code></pre></details><details class="api-symbol"><summary><code>path.map</code> · Méthode</summary><p>Renvoie un tableau contenant une transformation par segment.</p><pre><code>path.map(callback)

Paramètres
  callback: (key: string | number) =&gt; any

Retour
any[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L510">Extrait du test</a></strong><pre><code>path.map((p) =&gt; p)</code></pre></details><details class="api-symbol"><summary><code>path.reduce</code> · Méthode</summary><p>Combine les segments de gauche à droite avec un accumulateur initial explicite.</p><pre><code>path.reduce&lt;T&gt;(callback, initial)

Paramètres
  callback: (buf: T, item: string | number, index: number) =&gt; T
  initial: T

Retour
T</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L511">Extrait du test</a></strong><pre><code>path.reduce((str, p) =&gt; str + p, &#39;&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.parent</code> · Méthode</summary><p>Renvoie un chemin sans son dernier segment en conservant l’original.</p><p><a href="#usage-1">Adresse de contrôle ou chemin de données</a></p><pre><code>path.parent()

Paramètres
  Aucun

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>path.parent()</code></pre></details><details class="api-symbol"><summary><code>path.includes</code> · Méthode</summary><p>Teste un préfixe du chemin concret. Une occurrence au milieu ne suffit pas.</p><pre><code>path.includes(pattern)

Paramètres
  pattern: Pattern

Retour
any</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/json-schema/src/__tests__/traverse.spec.ts#L72">Extrait du test</a></strong><pre><code>FormPath.parse(path).includes(&#39;dd.mm&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.transform</code> · Méthode</summary><p>Passe les segments retenus comme arguments séparés du rappel et renvoie son résultat.</p><pre><code>path.transform&lt;T&gt;(regexp, callback)

Paramètres
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Retour
T | string</code></pre><strong>Exemple d’appel</strong><pre><code>path.transform(/^[0-9]+$/, (...ids) =&gt; ids)</code></pre></details><details class="api-symbol"><summary><code>path.match</code> · Méthode</summary><p>Compare une adresse concrète avec un motif. Deux motifs à jokers ne peuvent être comparés.</p><pre><code>path.match(pattern)

Paramètres
  pattern: Pattern

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>path.match(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.matchAliasGroup</code> · Méthode</summary><p>Teste l’adresse structurelle et son alias de données pour un sélecteur groupé.</p><pre><code>path.matchAliasGroup(name, alias)

Paramètres
  name: Pattern
  alias: Pattern

Retour
boolean</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/match.spec.ts#L53">Extrait du test</a></strong><pre><code>pattern.matchAliasGroup(&#39;aa&#39;, &#39;bb&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.existIn</code> · Méthode</summary><p>Teste la présence de la clé avant écriture, même si sa valeur vaut false.</p><pre><code>path.existIn(source?, start?)

Paramètres
  source?: any
  start?: number | Path

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>path.existIn(order)</code></pre></details><details class="api-symbol"><summary><code>path.getIn</code> · Méthode</summary><p>Suit ce chemin dans l’objet fourni. Une clé absente donne undefined.</p><pre><code>path.getIn(source?)

Paramètres
  source?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.getIn(order)</code></pre></details><details class="api-symbol"><summary><code>path.setIn</code> · Méthode</summary><p>Écrit dans l’objet fourni à ce chemin. Copiez-le avant pour isoler un brouillon.</p><pre><code>path.setIn(source?, value?)

Paramètres
  source?: any
  value?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.setIn(order, &#39;Paris&#39;)</code></pre></details><details class="api-symbol"><summary><code>path.deleteIn</code> · Méthode</summary><p>Supprime la propriété ciblée directement dans l’objet source.</p><pre><code>path.deleteIn(source?)

Paramètres
  source?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.deleteIn(order)</code></pre></details><details class="api-symbol"><summary><code>path.ensureIn</code> · Méthode</summary><p>Fournit une valeur de repli au chemin courant et conserve les réponses existantes.</p><pre><code>path.ensureIn(source?, defaults?)

Paramètres
  source?: any
  defaults?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>path.ensureIn(order, &#39;Lyon&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.match</code> · Méthode statique</summary><p>Construit un prédicat réutilisable sur les adresses concrètes des champs.</p><p><a href="#usage-1">Adresse de contrôle ou chemin de données</a></p><pre><code>Path.match(pattern)

Paramètres
  pattern: Pattern

Retour
{
    (target: any): boolean;
    path: Path;
    [isMatcher]: boolean;
  }</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/manager/path/src/__tests__/accessor.spec.ts#L465">Extrait du test</a></strong><pre><code>const matchPath = Path.match(&#39;a.b.c&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.isPathPattern</code> · Méthode statique</summary><p>Reconnaît les représentations de motifs acceptées avant analyse sans vérifier l’existence du champ.</p><pre><code>Path.isPathPattern(target)

Paramètres
  target: any

Retour
target is Pattern</code></pre><strong>Exemple d’appel</strong><pre><code>Path.isPathPattern(&#39;users.*.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.transform</code> · Méthode statique</summary><p>Filtre les segments par expression régulière et renvoie le résultat du rappel.</p><pre><code>Path.transform&lt;T&gt;(pattern, regexp, callback)

Paramètres
  pattern: Pattern
  regexp: string | RegExp
  callback: (...args: string[]) =&gt; T

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.transform(&#39;users.2.city&#39;, /[0-9]/, id =&gt; Number(id))</code></pre></details><details class="api-symbol"><summary><code>Path.parse</code> · Méthode statique</summary><p>Prépare un chemin réutilisable pour plusieurs lectures dans des objets différents.</p><p><a href="#usage-1">Adresse de contrôle ou chemin de données</a></p><pre><code>Path.parse(path?, base?)

Paramètres
  path?: Pattern
  base?: Pattern

Retour
Path</code></pre><strong>Exemple d’appel</strong><pre><code>const path = Path.parse(&#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.getIn</code> · Méthode statique</summary><p>Lit une réponse imbriquée sans créer les objets intermédiaires manquants.</p><p><a href="#usage-2">Mettre à jour un objet</a></p><pre><code>Path.getIn(source, pattern)

Paramètres
  source: any
  pattern: Pattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.getIn(form.values, &#39;city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.setIn</code> · Méthode statique</summary><p>Écrit directement dans l’objet source au chemin fourni.</p><p><a href="#usage-2">Mettre à jour un objet</a></p><pre><code>Path.setIn(source, pattern, value)

Paramètres
  source: any
  pattern: Pattern
  value: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.setIn(order, &#39;stops.0.city&#39;, &#39;Lille&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.deleteIn</code> · Méthode statique</summary><p>Supprime une clé imbriquée en conservant les propriétés voisines.</p><p><a href="#usage-2">Mettre à jour un objet</a></p><pre><code>Path.deleteIn(source, pattern)

Paramètres
  source: any
  pattern: Pattern

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.deleteIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.existIn</code> · Méthode statique</summary><p>Teste l’existence du chemin avant de décider de l’initialiser.</p><p><a href="#usage-2">Mettre à jour un objet</a></p><pre><code>Path.existIn(source, pattern, start?)

Paramètres
  source: any
  pattern: Pattern
  start?: number | Path

Retour
boolean</code></pre><strong>Exemple d’appel</strong><pre><code>Path.existIn(order, &#39;stops.0.city&#39;)</code></pre></details><details class="api-symbol"><summary><code>Path.ensureIn</code> · Méthode statique</summary><p>Initialise un chemin manquant sans écraser une ville déjà renseignée.</p><pre><code>Path.ensureIn(source, pattern, defaultValue?)

Paramètres
  source: any
  pattern: Pattern
  defaultValue?: any

Retour
any</code></pre><strong>Exemple d’appel</strong><pre><code>Path.ensureIn(order, &#39;stops.0.city&#39;, &#39;Tours&#39;)</code></pre></details>`,48)])])}const m=s(n,[["render",r]]);export{u as __pageData,m as default};
