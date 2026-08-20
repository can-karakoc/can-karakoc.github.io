export interface TerminalProject {
  id: string;
  name: string;
  snakeName: string;
  category: string;
  meta: string;
  description: string;
  stack: string[];
  href: string;
}

export const terminalProjects: TerminalProject[] = [
  {
    id: '01',
    name: 'Protein Interaction Explorer',
    snakeName: 'protein_interaction_explorer',
    category: 'full-stack',
    meta: 'Full-stack · Personal Project',
    description: 'Interactive web application for parsing, visualizing, and comparing protein structures with AlphaFold coloring schemes, automated contact detection, and exportable analysis reports.',
    stack: ['Next.js', 'React', 'Three.js', 'Mol*', 'Python', 'BioPython'],
    href: '/projects/protein-explorer',
  },
  {
    id: '02',
    name: 'GTM Engine',
    snakeName: 'gtm_engine',
    category: 'contract-work',
    meta: 'Contract Work · Enterprise',
    description: 'Enterprise-grade go-to-market intelligence platform combining AI-powered lead discovery, multi-stage enrichment pipelines, and automated outreach orchestration.',
    stack: ['Next.js 14', 'TypeScript', 'PostgreSQL', 'Temporal.io', 'Smartlead API'],
    href: '/projects/gtm-engine',
  },
  {
    id: '03',
    name: 'Embedding Similarity Search',
    snakeName: 'embedding_similarity_search',
    category: 'machine-learning',
    meta: 'Machine Learning · Research',
    description: 'ML-powered protein similarity search engine using transformer-based embeddings and vector databases. Enables researchers to discover biologically similar proteins from sequence data.',
    stack: ['React', 'FastAPI', 'ESM-2', 'FAISS', 'Transformers'],
    href: '/projects/embedding-search',
  },
  {
    id: '04',
    name: 'Energy & Carbon Emissions',
    snakeName: 'energy_carbon_emissions',
    category: 'data-science',
    meta: 'Data Science · Research',
    description: 'Statistical modeling project predicting renewable energy output and estimating causal impact of electricity pricing on carbon emissions using GLM and difference-in-differences.',
    stack: ['Python', 'Pandas', 'Scikit-learn', 'Statsmodels', 'Matplotlib'],
    href: '/projects/energy-emissions',
  },
  {
    id: '05',
    name: 'Lentivirus Gene Search Tool',
    snakeName: 'lentivirus_gene_search',
    category: 'genomics',
    meta: 'Genomics · Research',
    description: 'Specialized genome browser for lentivirus research, enabling interactive exploration of HIV-1, HIV-2, and SIV genomes with gene annotations and 3D protein structure visualization.',
    stack: ['JBrowse 2', 'React', 'TypeScript', 'BioPython', 'AlphaFold API'],
    href: '/projects/lentivirus-search',
  },
  {
    id: '06',
    name: 'Email Classification',
    snakeName: 'email_classification',
    category: 'machine-learning',
    meta: 'Machine Learning · Academic',
    description: 'Binary classification system for spam email detection using logistic regression with extensive feature engineering, L1/L2 regularization, and k-fold cross-validation.',
    stack: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'NLTK'],
    href: '/projects/email-classification',
  },
];
