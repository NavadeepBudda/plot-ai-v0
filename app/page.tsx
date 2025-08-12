import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Droplets, Shield, Users, ChevronRight, Leaf, BarChart3, Globe } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-blue-600 rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                PlotAI
              </span>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <Link href="/app.html" className="text-gray-600 hover:text-green-600 transition-colors font-medium">
                Water Optimization
              </Link>
              <Link href="/app2.html" className="text-gray-600 hover:text-green-600 transition-colors font-medium">
                Disease Detection
              </Link>
              <Link href="/team" className="text-gray-600 hover:text-green-600 transition-colors font-medium">
                Team
              </Link>
              <Link href="/contact" className="text-gray-600 hover:text-green-600 transition-colors font-medium">
                Contact
              </Link>
              <Button
                asChild
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
              >
                <Link href="/app.html">Get Started</Link>
              </Button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button variant="ghost" size="sm">
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <Badge className="mb-6 bg-green-100 text-green-800 hover:bg-green-100">
              🌱 Revolutionizing Agriculture with AI
            </Badge>

            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              End Global Hunger with{" "}
              <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                Smart Farming
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
              PlotAI combines water optimization and disease detection to help farmers increase crop yields, conserve
              water, and protect harvests using the power of artificial intelligence.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-lg px-8 py-6"
              >
                <Link href="/app.html">
                  Start Optimizing <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8 py-6 border-2 bg-transparent">
                <Link href="/app2.html">
                  Detect Diseases <Shield className="ml-2 w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">Millions</div>
              <div className="text-gray-600">Gallons of Water Saved</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">Thousands</div>
              <div className="text-gray-600">Dollars Saved Per Farm</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">Early</div>
              <div className="text-gray-600">Disease Detection</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-green-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-6">Two Powerful AI Solutions</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our comprehensive platform addresses the two biggest challenges facing modern agriculture
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Water Optimization Card */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Droplets className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">Water Optimization</CardTitle>
                <CardDescription className="text-lg text-gray-600">
                  Precise water calculations using evapotranspiration and crop-specific algorithms
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3 text-gray-600">
                  <li className="flex items-center">
                    <BarChart3 className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0" />
                    Calculate exact water coefficients for each plot
                  </li>
                  <li className="flex items-center">
                    <Globe className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0" />
                    Reduce water waste during global warming crisis
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="w-5 h-5 text-blue-500 mr-3 flex-shrink-0" />
                    Increase profit margins for struggling farmers
                  </li>
                </ul>
                <Button
                  asChild
                  className="w-full mt-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                >
                  <Link href="/app.html">
                    Optimize Water Usage <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Disease Detection Card */}
            <Card className="group hover:shadow-2xl transition-all duration-300 border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold text-gray-900">Disease Detection</CardTitle>
                <CardDescription className="text-lg text-gray-600">
                  TensorFlow-powered deep learning trained on thousands of crop images
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3 text-gray-600">
                  <li className="flex items-center">
                    <Shield className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                    Early detection using smartphone cameras
                  </li>
                  <li className="flex items-center">
                    <Leaf className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                    Prevent entire farm destruction from diseases
                  </li>
                  <li className="flex items-center">
                    <ArrowRight className="w-5 h-5 text-green-500 mr-3 flex-shrink-0" />
                    Protect millions of crops globally
                  </li>
                </ul>
                <Button
                  asChild
                  className="w-full mt-6 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                >
                  <Link href="/app2.html">
                    Detect Diseases <Shield className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-8">Our Mission: End Global Hunger</h2>
            <p className="text-xl text-gray-600 leading-relaxed mb-8">
              Born from witnessing firsthand the struggles of farmers in Georgia, PlotAI addresses the root causes of
              crop loss: inefficient watering and plant diseases. These issues don't just reduce yields—they contribute
              directly to global hunger.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed">
              By optimizing farming practices and protecting crops from environmental harm, PlotAI's tools work in
              harmony to rapidly increase crop supply and put a stop to global hunger, one farm at a time.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Ready to Transform Your Farm?</h2>
          <p className="text-xl text-green-100 mb-8 max-w-3xl mx-auto">
            Join the agricultural revolution. Start with water optimization or disease detection today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="text-lg px-8 py-6 bg-white text-green-600 hover:bg-gray-50"
            >
              <Link href="/app.html">
                Start Water Optimization <Droplets className="ml-2 w-5 h-5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 border-2 border-white text-white hover:bg-white hover:text-green-600 bg-transparent"
            >
              <Link href="/team">
                Meet Our Team <Users className="ml-2 w-5 h-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-green-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">PlotAI</span>
              </div>
              <p className="text-gray-400 max-w-md">
                Revolutionizing agriculture with AI-powered water optimization and disease detection to end global
                hunger.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Solutions</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/app.html" className="hover:text-white transition-colors">
                    Water Optimization
                  </Link>
                </li>
                <li>
                  <Link href="/app2.html" className="hover:text-white transition-colors">
                    Disease Detection
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/team" className="hover:text-white transition-colors">
                    Team
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 PlotAI. Ending global hunger through smart farming technology.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
