import fs from "fs/promises"
import path from "path"

export interface SiteConfig {
  title: string
  bio: string
}

export interface Category {
  category_id: number
  category_name: string
}

export interface Article {
  article_id: string
  article_title: string
  author_name?: string
  category_id: number
  article_created_at: string
  article_keywords: string[]
  article_description: string
  article_directory: string
  featured_image: string
}

export interface SocialLink {
  name: string
  url: string
}

export interface FooterContent {
  copyright: string
  socialLinks: SocialLink[]
}

const publicDir = path.join(process.cwd(), "public")

export async function getSiteConfig(): Promise<SiteConfig> {
  const filePath = path.join(publicDir, "content", "site.json")
  const fileContent = await fs.readFile(filePath, "utf-8")
  return JSON.parse(fileContent)
}

export async function getCategories(): Promise<Category[]> {
  const filePath = path.join(publicDir, "content", "categories.json")
  const fileContent = await fs.readFile(filePath, "utf-8")
  return JSON.parse(fileContent)
}

export async function getArticles(): Promise<Article[]> {
  const filePath = path.join(publicDir, "content", "articles.json")
  const fileContent = await fs.readFile(filePath, "utf-8")
  return JSON.parse(fileContent)
}

export async function getArticleContent(directory: string): Promise<string> {
  const filePath = path.join(publicDir, "data", directory, "index.md")
  const fileContent = await fs.readFile(filePath, "utf-8")
  return fileContent
}

export async function getFooterContent(): Promise<FooterContent> {
  const filePath = path.join(publicDir, "content", "footer.json")
  const fileContent = await fs.readFile(filePath, "utf-8")
  return JSON.parse(fileContent)
}
