import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'
import HeroBanner from '../components/HeroBanner'
import CategoryFilter from '../components/CategoryFilter'
import BlogCard from '../components/BlogCard'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { blogAPI, bannerAPI } from '../utils/api'
import { TrendingUp } from 'lucide-react'

const HomePage = ({ initialData, banners }) => {
  const router = useRouter()
  const [blogs, setBlogs] = useState(initialData?.blogs || [])
  const [featuredBlogs, setFeaturedBlogs] = useState(initialData?.featuredBlogs || [])
  const [latestBlogs, setLatestBlogs] = useState(initialData?.latestBlogs || [])
  const [popularBlogs, setPopularBlogs] = useState(initialData?.popularBlogs || [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState(null)

  // URL parameters
  const { categorySlug, tag, search } = router.query
  const INITIAL_DISPLAY_COUNT = 3

  useEffect(() => {
    // Set category from URL
    if (categorySlug) {
      setSelectedCategory(categorySlug)
    } else {
      setSelectedCategory(null)
    }
  }, [categorySlug])

  useEffect(() => {
    if (router.isReady) {
      fetchData()
    }
  }, [selectedCategory, tag, search, router.isReady])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Build query parameters
      const params = {}
      if (selectedCategory) params.category = selectedCategory
      if (tag) params.tag = tag
      if (search) params.search = search

      // Fetch all blogs
      const allBlogsResponse = await blogAPI.getBlogs(params)
      setBlogs(allBlogsResponse.blogs || [])

      // Fetch featured blogs
      const featuredParams = { ...params, featured: true }
      const featuredResponse = await blogAPI.getBlogs(featuredParams)
      setFeaturedBlogs(featuredResponse.blogs || [])

      // Fetch latest blogs
      const latestResponse = await blogAPI.getBlogs(params)
      setLatestBlogs(latestResponse.blogs || [])

      // Fetch popular blogs (using featured as proxy for popular)
      const popularResponse = await blogAPI.getBlogs({ featured: true, limit: 4 })
      setPopularBlogs(popularResponse.blogs || [])

    } catch (err) {
      setError('Failed to load content. Please try again.')
      console.error('Error fetching data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCategorySelect = (categorySlug) => {
    setSelectedCategory(categorySlug)
    // Update URL without page reload
    const newUrl = categorySlug ? `/category/${categorySlug}` : '/'
    router.push(newUrl, undefined, { shallow: true })
  }

  const displayFeaturedBlogs = featuredBlogs.slice(0, INITIAL_DISPLAY_COUNT)
  const displayLatestBlogs = latestBlogs.slice(0, 6) // 6 articles for 3x2 grid

  if (error) {
    return (
      <>
        <Head>
          <title>Error - Boganto</title>
        </Head>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-navy-800 mb-4">Something went wrong</h2>
            <p className="text-navy-600 mb-6">{error}</p>
            <button
              onClick={fetchData}
              className="btn-primary"
            >
              Try Again
            </button>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Head>
        <title>Boganto - Premium Bookstore Blog</title>
        <meta name="description" content="Discover the latest articles, book reviews, and literary insights on Boganto - your premium destination for book lovers and literature enthusiasts." />
        <meta property="og:title" content="Boganto - Premium Bookstore Blog" />
        <meta property="og:description" content="Discover the latest articles, book reviews, and literary insights on Boganto - your premium destination for book lovers and literature enthusiasts." />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80" />
        <link rel="canonical" href="https://boganto.com" />
      </Head>

      <Header />
      <main>
        <div className="min-h-screen bg-gray-50">
          {/* Hero Banner */}
          <HeroBanner banners={banners} />

          {/* Categories Section - Mobile: Below Hero, Desktop: Left Sidebar */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="lg:hidden py-8">
              <CategoryFilter 
                onCategorySelect={handleCategorySelect}
                selectedCategory={selectedCategory}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Left Sidebar - Categories and Popular Articles */}
              <aside className="lg:col-span-1 order-2 lg:order-1">
                <div className="sticky top-24 space-y-8">
                  {/* Categories - Desktop only */}
                  <div className="hidden lg:block">
                    <CategoryFilter 
                      onCategorySelect={handleCategorySelect}
                      selectedCategory={selectedCategory}
                    />
                  </div>
                  
                  {/* Popular Articles */}
                  {popularBlogs.length > 0 && (
                    <div className="bg-white rounded-xl shadow-lg p-6">
                      <h3 className="text-lg font-semibold text-navy-800 mb-6 flex items-center">
                        <TrendingUp className="h-5 w-5 mr-2 text-primary-500" />
                        Popular Articles
                      </h3>
                      
                      <div className="space-y-1">
                        {popularBlogs.map((blog) => (
                          <div key={blog.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
                            <div className="flex-shrink-0">
                              <img
                                src={blog.featured_image || 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80'}
                                alt={blog.title}
                                className="w-16 h-16 object-cover rounded-lg"
                                onError={(e) => {
                                  e.target.src = 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80'
                                }}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-semibold text-navy-800 leading-tight mb-1 hover:text-primary-600 transition-colors duration-200">
                                <Link href={`/blog/${blog.slug}`} className="line-clamp-2">
                                  {blog.title}
                                </Link>
                              </h4>
                              <div className="flex items-center text-xs text-navy-400">
                                <span>{blog.view_count || 0} views</span>
                                {blog.is_featured && (
                                  <span className="ml-2 px-2 py-0.5 bg-primary-100 text-primary-600 rounded-full text-xs">
                                    Featured
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </aside>

              {/* Main Content */}
              <section className="lg:col-span-3 order-1 lg:order-2">
                {loading ? (
                  /* Loading State */
                  <div className="space-y-8">
                    {[...Array(3)].map((_, index) => (
                      <div key={index} className="card p-6">
                        <div className="animate-pulse">
                          <div className="h-48 bg-gray-200 rounded mb-4"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                          <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-12">
                    {/* Featured Articles Section */}
                    {!search && !selectedCategory && !tag && featuredBlogs.length > 0 && (
                      <section>
                        <h2 className="text-3xl font-bold text-navy-800 mb-8 text-center">
                          Featured Articles
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                          {displayFeaturedBlogs.map((blog) => (
                            <BlogCard key={blog.id} blog={blog} />
                          ))}
                        </div>
                        
                        {featuredBlogs.length > INITIAL_DISPLAY_COUNT && (
                          <div className="text-center mt-8">
                            <Link
                              href="/featured"
                              className="btn-secondary"
                            >
                              See More Featured Articles
                            </Link>
                          </div>
                        )}
                      </section>
                    )}

                    {/* Latest Articles Section */}
                    <section>
                      <h2 className="text-3xl font-bold text-navy-800 mb-8 text-center">
                        {search || selectedCategory || tag ? 'Articles' : 'Latest Articles'}
                      </h2>
                      
                      {(search || selectedCategory || tag ? blogs : latestBlogs).length === 0 ? (
                        <div className="text-center py-12">
                          <h3 className="text-xl font-semibold text-navy-700 mb-4">No articles found</h3>
                          <p className="text-navy-500 mb-6">
                            {search && "Try adjusting your search terms"}
                            {selectedCategory && "No articles in this category yet"}
                            {tag && "No articles with this tag"}
                            {!search && !selectedCategory && !tag && "No articles available"}
                          </p>
                          {(search || selectedCategory || tag) && (
                            <button
                              onClick={() => {
                                setSelectedCategory(null)
                                router.push('/')
                              }}
                              className="btn-primary"
                            >
                              View All Articles
                            </button>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                            {(search || selectedCategory || tag ? blogs : displayLatestBlogs).map((blog) => (
                              <BlogCard key={blog.id} blog={blog} />
                            ))}
                          </div>
                          
                          {!search && !selectedCategory && !tag && latestBlogs.length > 6 && (
                            <div className="text-center mt-8">
                              <Link
                                href="/latest"
                                className="btn-secondary"
                              >
                                See More Latest Articles
                              </Link>
                            </div>
                          )}
                        </>
                      )}
                    </section>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

// Use SSR instead of SSG to avoid build-time issues
export async function getServerSideProps() {
  return {
    props: {
      initialData: {
        blogs: [],
        featuredBlogs: [],
        latestBlogs: [],
        popularBlogs: []
      },
      banners: []
    }
  }
}

export default HomePage