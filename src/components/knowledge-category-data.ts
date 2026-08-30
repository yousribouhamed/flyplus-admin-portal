import { KNOWLEDGE_DOCUMENTS, type KnowledgeDocument } from "@/data";

export interface KnowledgeCategory {
  slug: string;
  name: string;
  documents: number;
  color: string;
  description: string;
}

export const KNOWLEDGE_CATEGORIES: KnowledgeCategory[] = [
  {
    slug: "product-how-to-guides",
    name: "Product How-To Guides",
    documents: 3,
    color: "#4f7ee8",
    description: "Step-by-step product guidance for customers and operations teams.",
  },
  {
    slug: "baggage-rules",
    name: "Baggage Rules",
    documents: 5,
    color: "#7c55e7",
    description: "Baggage limits, handling requirements, and travel restrictions.",
  },
  {
    slug: "airport-guidelines",
    name: "Airport Guidelines",
    documents: 2,
    color: "#50b4ce",
    description: "Airport-specific instructions, terminal maps, and operating guidance.",
  },
  {
    slug: "airline-specific-regulations",
    name: "Airline-Specific Regulations",
    documents: 2,
    color: "#f0a938",
    description: "Requirements and procedures that apply to individual airline partners.",
  },
  {
    slug: "client-specific-policies",
    name: "Client-Specific Policies",
    documents: 2,
    color: "#56b986",
    description: "Policies and service rules configured for specific Fly+ clients.",
  },
  {
    slug: "prohibited-items",
    name: "Prohibited Items",
    documents: 1,
    color: "#e5534b",
    description: "Restricted and prohibited baggage items with customer-facing guidance.",
  },
  {
    slug: "terms-and-service-descriptions",
    name: "Terms and Service Descriptions",
    documents: 1,
    color: "#5d5de6",
    description: "Service definitions, terms, and supporting customer information.",
  },
];

const CATEGORY_ALIASES: Record<string, string[]> = {
  "product-how-to-guides": ["Product How to Guide"],
  "baggage-rules": ["Baggage Rules"],
  "airport-guidelines": ["Airport Guidelines"],
  "airline-specific-regulations": ["Airlines Specific Policies"],
  "client-specific-policies": ["Client Specific Policies"],
  "prohibited-items": ["Prohibited Items"],
  "terms-and-service-descriptions": ["Term and Services Description"],
};

export function getKnowledgeCategory(slug: string) {
  return KNOWLEDGE_CATEGORIES.find((category) => category.slug === slug);
}

export function getCategoryDocuments(slug: string): KnowledgeDocument[] {
  const aliases = CATEGORY_ALIASES[slug] ?? [];
  return KNOWLEDGE_DOCUMENTS.filter((document) => aliases.includes(document.category));
}
