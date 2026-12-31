import{_ as t,o as n,c as a,a2 as i}from"./chunks/framework.Bkl9zdtf.js";const h=JSON.parse('{"title":"@formivue-design/rich-text-runtime","description":"","frontmatter":{},"headers":[],"params":{"pkg":"rich-text-runtime"},"relativePath":"fr/guide/api/rich-text-runtime.md","filePath":"fr/guide/api/[pkg].md"}'),s={name:"fr/guide/api/rich-text-runtime.md"};function o(r,e,l,u,d,c){return n(),a("div",null,[...e[0]||(e[0]=[i(`<h1 id="formivue-design-rich-text-runtime" tabindex="-1">@formivue-design/rich-text-runtime <a class="header-anchor" href="#formivue-design-rich-text-runtime" aria-label="Permalink to &quot;@formivue-design/rich-text-runtime&quot;">​</a></h1><p>Enregistrer <code>RichTextMaterials</code> pour éditer le champ avec Tiptap.</p><h2 id="usage-1" tabindex="-1">Charger l’éditeur au moment utile <a class="header-anchor" href="#usage-1" aria-label="Permalink to &quot;Charger l’éditeur au moment utile {#usage-1}&quot;">​</a></h2><p><code>RichTextMaterials</code> fournit le composant à enregistrer sous <code>RichText</code>. <code>richTextRuntime</code> emballe cette table pour le registre d’extensions. Le composant charge l’éditeur Tiptap à la demande. Une prévisualisation correcte sur le canevas ne teste donc pas le chargement du module d’édition dans l’application publiée.</p><p>En utilisation directe, fournissez <code>value</code> et traitez <code>change</code> pour conserver la nouvelle chaîne. Reliez <code>focus</code> et <code>blur</code> aux événements du champ si la validation dépend de la sortie du contrôle. Testez aussi le retour à une valeur vide et la réinitialisation du formulaire.</p><h2 id="usage-2" tabindex="-1">Comprendre le contenu restitué <a class="header-anchor" href="#usage-2" aria-label="Permalink to &quot;Comprendre le contenu restitué {#usage-2}&quot;">​</a></h2><p>Le traitement partagé conserve un ensemble limité de balises et d’attributs. Les liens doivent être analysables et utiliser HTTP, HTTPS ou <code>mailto</code>. Une chaîne sans texte utile peut produire un rendu HTML vide. Pour diagnostiquer une différence après collage, comparez le texte et le HTML normalisé sur un navigateur disposant du DOM.</p><h2 id="exemple-d-integration" tabindex="-1">Exemple d’intégration <a class="header-anchor" href="#exemple-d-integration" aria-label="Permalink to &quot;Exemple d’intégration&quot;">​</a></h2><p>Enregistrez le champ Tiptap sous RichText avec les champs standard. Le schéma le sélectionne via x-component. Passez <code>RichTextMaterials</code> dans la table de composants. Utilisez le SchemaField retourné sous FormProvider avec un schéma contenant <code>&quot;x-component&quot;: &quot;RichText&quot;</code>.</p><div class="language-ts vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">ts</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { RichTextMaterials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/rich-text-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { Materials } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue-design/formivue-runtime&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">import</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { createSchemaField } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">from</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> &#39;@formivue/vue&#39;</span></span>
<span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">export</span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;"> const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> { </span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;">SchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;"> } </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">=</span><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;"> createSchemaField</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">({</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">  components: { </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">Materials, </span><span style="--shiki-light:#D73A49;--shiki-dark:#F97583;">...</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">RichTextMaterials },</span></span>
<span class="line"><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8;">})</span></span></code></pre></div><p><a href="./formivue-runtime.html"><code>@formivue-design/formivue-runtime</code></a> · <a href="./vue.html"><code>@formivue/vue</code></a> · <a href="./../packages.html">Toutes les bibliothèques</a></p><p>Dépliez une fonction ou une méthode pour consulter ses paramètres et son retour. <code>?</code> indique un argument facultatif. Les exemples supposent les objets déjà initialisés. Pour une méthode renvoyée par une fabrique ou un composable, le nom avant le point désigne son résultat. Les variables node, container et controller représentent un modèle existant, un élément DOM et un AbortController.</p><h2 id="formivue-design-rich-text-runtime-1" tabindex="-1"><code>@formivue-design/rich-text-runtime</code> <a class="header-anchor" href="#formivue-design-rich-text-runtime-1" aria-label="Permalink to &quot;\`@formivue-design/rich-text-runtime\`&quot;">​</a></h2><details class="api-symbol"><summary><code>RichText</code> · Composant Vue</summary><p><a href="#usage-1">Charger l’éditeur au moment utile</a></p><pre><code>props {
  value?: string
  placeholder?: string
  minHeight?: number
  toolbar?: boolean
  toolbarItems?: import(&quot;@formivue-design/shadcn-advanced-runtime/rich-text&quot;).RichTextTool[]
  showCount?: boolean
  maxLength?: number
  locale?: string
  disabled?: boolean
  readOnly?: boolean
  readPretty?: boolean
  canvasPreview?: boolean
}
Événements (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[]</code></pre></details><details class="api-symbol"><summary><code>RichTextMaterials</code> · Registre de composants</summary><p><a href="#usage-1">Charger l’éditeur au moment utile</a></p><pre><code>RichTextMaterials {
  RichText: typeof RichText
}</code></pre></details><details class="api-symbol"><summary><code>richTextRuntime</code> · Export</summary><p><a href="#usage-1">Charger l’éditeur au moment utile</a></p><pre><code>richTextRuntime: {
  id: string;
  materials: {
    RichText: DefineComponent&lt;ExtractPropTypes&lt;{
      value: StringConstructor;
      placeholder: StringConstructor;
      minHeight: {
        type: NumberConstructor;
        default: number;
      };
      toolbar: {
        type: BooleanConstructor;
        default: boolean;
      };
      toolbarItems: PropType&lt;import(&quot;@formivue-design/shadcn-advanced-runtime/rich-text&quot;).RichTextTool[]&gt;;
      showCount: BooleanConstructor;
      maxLength: NumberConstructor;
      locale: {
        type: StringConstructor;
        default: string;
      };
      disabled: BooleanConstructor;
      readOnly: BooleanConstructor;
      readPretty: BooleanConstructor;
      canvasPreview: BooleanConstructor;
    }&gt;, () =&gt; VNode&lt;RendererNode, RendererElement, {
      [key: string]: any;
    }&gt;, {}, {}, {}, ComponentOptionsMixin, ComponentOptionsMixin, (&quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;)[], &quot;blur&quot; | &quot;change&quot; | &quot;focus&quot;, PublicProps, Readonly&lt;ExtractPropTypes&lt;{
      value: StringConstructor;
      placeholder: StringConstructor;
      minHeight: {
        type: NumberConstructor;
        default: number;
      };
      toolbar: {
        type: BooleanConstructor;
        default: boolean;
      };
      toolbarItems: PropType&lt;import(&quot;@formivue-design/shadcn-advanced-runtime/rich-text&quot;).RichTextTool[]&gt;;
      showCount: BooleanConstructor;
      maxLength: NumberConstructor;
      locale: {
        type: StringConstructor;
        default: string;
      };
      disabled: BooleanConstructor;
      readOnly: BooleanConstructor;
      readPretty: BooleanConstructor;
      canvasPreview: BooleanConstructor;
    }&gt;&gt; &amp; Readonly&lt;{
      onBlur?: (...args: any[]) =&gt; any;
      onChange?: (...args: any[]) =&gt; any;
      onFocus?: (...args: any[]) =&gt; any;
    }&gt;, {
      readOnly: boolean;
      disabled: boolean;
      readPretty: boolean;
      locale: string;
      canvasPreview: boolean;
      toolbar: boolean;
      showCount: boolean;
      minHeight: number;
    }, {}, {}, {}, string, ComponentProvideOptions, true, {}, any&gt;;
  };
}</code></pre></details>`,16)])])}const m=t(s,[["render",o]]);export{h as __pageData,m as default};
