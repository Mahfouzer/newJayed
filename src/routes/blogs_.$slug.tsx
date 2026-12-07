import { createFileRoute, notFound } from '@tanstack/react-router'
import { getPost, type Post } from '../lib/posts'
import { getPostMeta, isoMonth, postSeo } from '../lib/posts.meta'
import { notFoundHead, postImage, seoHead } from '../lib/seo'
import { translations } from '../lib/i18n'
import { BreadcrumbSchema } from '../components/seo/BreadcrumbSchema'
import { BlogPostPage } from './blog_.$slug'

export const Route = createFileRoute('/blogs_/$slug')({
  head: ({ params }) => {
    const post = getPostMeta(params.slug)
    if (!post) return notFoundHead(translations.en.pageMeta.blogUnknown.title)
    const h = seoHead({ path: `/blogs/${params.slug}`, ...postSeo(post), type: 'article', image: postImage(params.slug) })
    return { ...h, meta: [...h.meta, { property: 'article:published_time', content: isoMonth(post.date) }] }
  },
  loader: ({ params }): Post => {
    const post = getPost(params.slug)
    if (!post) throw notFound()
    return post
  },
  component: BlogPostDetail,
})

function BlogPostDetail() {
  const post = Route.useLoaderData() as Post
  return (
    <>
      <BreadcrumbSchema items={[{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blogs' }, { name: post.title, path: `/blogs/${post.slug}` }]} />
      <BlogPostPage post={post} />
    </>
  )
}
