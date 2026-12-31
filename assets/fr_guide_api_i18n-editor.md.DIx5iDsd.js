import{_ as e,o as a,c as n,a2 as s}from"./chunks/framework.Bkl9zdtf.js";const u=JSON.parse('{"title":"@formivue-design/i18n-editor","description":"","frontmatter":{},"headers":[],"params":{"pkg":"i18n-editor"},"relativePath":"fr/guide/api/i18n-editor.md","filePath":"fr/guide/api/[pkg].md"}'),t={name:"fr/guide/api/i18n-editor.md"};function r(o,i,l,p,d,h){return a(),n("div",null,[...i[0]||(i[0]=[s(`<h1 id="formivue-design-i18n-editor" tabindex="-1">@formivue-design/i18n-editor <a class="header-anchor" href="#formivue-design-i18n-editor" aria-label="Permalink to &quot;@formivue-design/i18n-editor&quot;">​</a></h1><p>Modifier les <a href="./../document-languages.html">textes traduits</a> avec <code>QuickTranslationEditor</code>.</p><h2 id="usage-1" tabindex="-1">Modifier une traduction locale <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Modifier une traduction locale {#usage-1}&quot;">​</a></h2><p><code>createTranslationDraft</code> reçoit une cible et des options de langue. La cible désigne le type de propriétaire, le nœud et la propriété qui porte le texte. Pour traduire uniquement le titre d’une colonne, sélectionnez cette colonne. Modifier le titre du champ parent affecterait un autre texte.</p><p><code>setText</code> affecte un texte à une langue. Avec <code>setMode</code>, <code>inherit</code> rétablit la recherche par repli, <code>override</code> impose une traduction et <code>hide</code> masque le texte. Copier la valeur de repli dans une traduction explicite empêche de profiter de ses changements ultérieurs. Consultez <code>issues.value</code> puis <code>canApply.value</code> avant de valider.</p><h2 id="usage-2" tabindex="-1">Réintégrer la modification <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Réintégrer la modification {#usage-2}&quot;">​</a></h2><p><code>QuickTranslationEditor</code> transmet le propriétaire mis à jour avec <code>apply</code>. Remplacez le propriétaire visé dans le document et conservez les propriétés voisines. <code>TranslationOriginView</code> aide à expliquer pourquoi un texte est affiché alors que la case locale est vide. En cas d’annulation, gardez le document précédent.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Traduisez un titre du schéma sans modifier la langue source. Appliquez uniquement un brouillon valide. <code>target</code> identifie l’objet et la propriété. <code>setText</code> modifie une langue et <code>apply()</code> renvoie l’objet mis à jour.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createTranslationDraft } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/i18n-editor&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> type</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { TranslationTarget } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-transformer&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> target</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  kind: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;model&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  property: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;title&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">,</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  node: { type: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;string&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, title: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;Ville&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">} </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">satisfies</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> TranslationTarget</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">const</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> draft</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> =</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createTranslationDraft</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(target, {</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  i18n: { defaultLocale: </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, locales: [</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;fr&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;en&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">] },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">draft.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">setText</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;en&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">, </span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;">&#39;City&#39;</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">)</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">if</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> (draft.canApply.value) console.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">log</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">(draft.</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">apply</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">())</span></span></code></pre></div><p><a href="./formivue-transformer.html"><code>@formivue-design/formivue-transformer</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-i18n-editor-1" tabindex="-1"><code>@formivue-design/i18n-editor</code> <a class="header-anchor" href="#formivue-design-i18n-editor-1" aria-label="Permalink to &quot;\`@formivue-design/i18n-editor\`&quot;">​</a></h2><details class="api-symbol"><summary><code>createChoiceMatrix</code> · Fonction</summary><p>A row belongs to its owner in a frozen ordering, never to its label or value.</p><pre><code>createChoiceMatrix(kind, items, options)

Paramètres
  kind: Kind
  items: readonly unknown[]
  options: TranslationEditorOptions

Retour
{
  rows: {
    path: string;
    parents: string[];
    group: boolean;
    value: string;
    draft: TranslationDraft&lt;TranslationTarget&gt;;
    origins: ComputedRef&lt;import(&quot;@formivue-design/formivue-transformer&quot;).TranslationOrigin[]&gt;;
  }[];
  dirty: ComputedRef&lt;boolean&gt;;
  canApply: ComputedRef&lt;boolean&gt;;
  apply: (current?: readonly unknown[], config?: DocumentI18nConfig) =&gt; unknown[];
}</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/i18n-editor/src/__tests__/matrix.spec.ts#L30">Extrait du test</a></strong><pre><code>const matrix = createChoiceMatrix(&#39;oneOf&#39;, branches, {
    i18n,
    model: { root },
  })</code></pre></details><details class="api-symbol"><summary><code>choiceMatrix.apply</code> · Méthode</summary><p>Applique la matrice de traduction modifiée aux choix courants selon la configuration fournie.</p><pre><code>choiceMatrix.apply(current?, config?)

Paramètres
  current?: readonly unknown[]
  config?: DocumentI18nConfig

Retour
unknown[]</code></pre><strong><a href="https://github.com/stefapi/formivue-design/blob/main/design/i18n-editor/src/__tests__/matrix.spec.ts#L40">Extrait du test</a></strong><pre><code>matrix.apply()</code></pre></details><details class="api-symbol"><summary><code>createTranslationDraft</code> · Fonction</summary><p>One editing session for one property. Only explicit changes reach the transformer.</p><p><a href="#usage-1">Modifier une traduction locale</a></p><pre><code>createTranslationDraft&lt;T extends TranslationTarget&gt;(target, options)

Paramètres
  target: T
  options: TranslationEditorOptions

Retour
TranslationDraft&lt;T&gt;</code></pre><strong>Exemple d’appel</strong><pre><code>const draft = createTranslationDraft(target, {
  i18n: { defaultLocale: &#39;fr&#39;, locales: [&#39;fr&#39;, &#39;en&#39;] },
})</code></pre></details><details class="api-symbol"><summary><code>QuickTranslationEditor</code> · Composant Vue</summary><p><a href="#usage-2">Réintégrer la modification</a></p><pre><code>props {
  takeFocus?: () =&gt; string | undefined
  commit?: (value: TranslationTarget[&quot;node&quot;]) =&gt; void
  target: TranslationTarget
  options: TranslationEditorOptions
  label: string
  language?: string
  multiline?: boolean
}
Événements {
  apply: (owner: TranslationTarget[&quot;node&quot;]) =&gt; boolean;
  cancel: () =&gt; true;
}</code></pre></details><details class="api-symbol"><summary><code>TranslationMatrix</code> · Composant Vue</summary><pre><code>props {
  takeFocus?: () =&gt; string | undefined
  initialPath?: string
  commit?: (value: unknown[]) =&gt; void
  kind: Kind
  items: readonly unknown[]
  options: TranslationEditorOptions
  language?: string
  label?: string
}
Événements {
  apply: (items: unknown[]) =&gt; boolean;
}</code></pre></details><details class="api-symbol"><summary><code>TranslationOriginView</code> · Composant Vue</summary><p><a href="#usage-2">Réintégrer la modification</a></p><pre><code>props {
  origin: TranslationOrigin
  locale: string
  language: string
  openDefinition?: (pointer: string) =&gt; void
  locked?: boolean
}</code></pre></details>`,19)])])}const k=e(t,[["render",r]]);export{u as __pageData,k as default};
