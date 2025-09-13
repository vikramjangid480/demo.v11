import React from 'react'
import Link from 'next/link'
import { Calendar, Eye, Tag } from 'lucide-react'
import { utils } from '../utils/api'

const BlogCard = ({ blog, featured = false }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
  
  return (
    <article className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group border border-gray-100">
      {/* Image */}
      <div className="relative h-40 overflow-hidden">
        <img
          src={blog.featured_image || defaultImage}
          alt={blog.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = defaultImage
          }}
        />
        {blog.is_featured && (
          <div className="absolute top-2 left-2">
            <span className="bg-primary-500 text-white px-2 py-1 rounded-md text-xs font-medium">
              Featured
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category & Meta Info */}
        <div className="flex items-center justify-between mb-2">
          {blog.category && (
            <Link
              href={`/category/${blog.category.slug}`}
              className="inline-block"
            >
              <span className="bg-primary-50 text-primary-700 px-2 py-1 rounded-md text-xs font-medium hover:bg-primary-100 transition-colors duration-200">
                {blog.category.name}
              </span>
            </Link>
          )}
          <div className="flex items-center text-xs text-gray-500">
            <Calendar className="h-3 w-3 mr-1" />
            <span>{utils.formatDate(blog.created_at)}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className={`font-semibold text-gray-900 mb-2 leading-snug hover:text-primary-600 transition-colors duration-200 line-clamp-2 ${
          featured ? 'text-lg' : 'text-base'
        }`}>
          <Link href={`/blog/${blog.slug}`}>
            {blog.title}
          </Link>
        </h3>

        {/* Excerpt */}
        <p className="text-gray-600 text-sm mb-3 leading-relaxed line-clamp-2">
          {blog.excerpt || utils.generateExcerpt(blog.content)}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center text-xs text-gray-500">
            <Eye className="h-3 w-3 mr-1" />
            <span>{blog.view_count || 0} views</span>
          </div>
          
          <Link
            href={`/blog/${blog.slug}`}
            className="text-primary-500 hover:text-primary-600 text-sm font-medium transition-colors duration-200"
          >
            Read more
          </Link>
        </div>
      </div>
    </article>
  )
}

export default BlogCard