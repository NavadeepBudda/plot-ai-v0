"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Leaf, Code, Users, Heart, Menu, X } from "lucide-react"

export default function TeamPage() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const teamMembers = [
    {
      name: "Navadeep Budda",
      role: "Co-Founder",
      school: "Lambert High School",
      bio: "Navadeep Budda is a driven student at Lambert High School with a background in information technology. He combines his experience of programming with community service to create solutions that make a real impact.",
      skills: ["Information Technology", "Full-Stack Development", "Community Service"],
      gradient: "from-blue-500 to-purple-600",
      bgGradient: "from-blue-50 to-purple-50",
    },
    {
      name: "Amrit Nallur",
      role: "Co-Founder",
      school: "Computer Science Student",
      bio: "Amrit is a dedicated computer science student with a passion for solving problems using code. Constantly exploring new technologies, he uses his skills to build solutions and make change globally.",
      skills: ["Computer Science", "Problem Solving", "Global Impact"],
      gradient: "from-green-500 to-teal-600",
      bgGradient: "from-green-50 to-teal-50",
    },
    {
      name: "Samvid Konchada",
      role: "Co-Founder",
      school: "High School Student",
      bio: "Samvid Konchada is a high school student with a passion for computer science and programming. He is interested in building useful tools while preserving privacy and security.",
      skills: ["Computer Science", "Privacy & Security", "Product Development"],
      gradient: "from-orange-500 to-red-600",
      bgGradient: "from-orange-50 to-red-50",
    },
  ]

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
              <Link
                href="/"
                className="text-xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent"
              >
                PlotAI
              </Link>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <Link href="/app.html" className="text-gray-600 hover:text-green-600 transition-colors font-medium">
                Water Optimization
              </Link>
              <Link href="/app2.html" className="text-gray-600 hover:text-green-600 transition-colors font-medium">
                Disease Detection
              </Link>
              <Link href="/team" className="text-green-600 font-medium">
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
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-b shadow-lg">
            <div className="px-4 py-4 space-y-4">
              <Link 
                href="/app.html" 
                className="block text-gray-600 hover:text-green-600 transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Water Optimization
              </Link>
              <Link 
                href="/app2.html" 
                className="block text-gray-600 hover:text-green-600 transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Disease Detection
              </Link>
              <Link 
                href="/team" 
                className="block text-green-600 font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Team
              </Link>
              <Link 
                href="/contact" 
                className="block text-gray-600 hover:text-green-600 transition-colors font-medium py-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Contact
              </Link>
              <Button
                asChild
                className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 mt-4"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Link href="/app.html">Get Started</Link>
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <Button asChild variant="ghost" className="mb-8">
          <Link href="/">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </Button>
      </div>

      {/* Hero Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge className="mb-6 bg-green-100 text-green-800 hover:bg-green-100">
              <Users className="w-4 h-4 mr-2" />
              Meet the Founders
            </Badge>

            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              The Team Behind{" "}
              <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">PlotAI</span>
            </h1>

            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
              Three passionate students united by a mission to end global hunger through innovative agricultural
              technology
            </p>
          </div>
        </div>
      </section>

      {/* Team Members */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <Card
                key={index}
                className="group hover:shadow-2xl transition-all duration-500 border-0 bg-white/80 backdrop-blur-sm overflow-hidden"
              >
                <div className={`h-32 bg-gradient-to-br ${member.bgGradient} relative`}>
                  <div className="absolute inset-0 bg-gradient-to-br opacity-20" />
                  <div className="absolute bottom-4 left-6">
                    <div
                      className={`w-16 h-16 bg-gradient-to-br ${member.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Code className="w-8 h-8 text-white" />
                    </div>
                  </div>
                </div>

                <CardContent className="p-6 pt-8">
                  <div className="mb-4">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{member.name}</h3>
                    <p
                      className={`text-lg font-semibold bg-gradient-to-r ${member.gradient} bg-clip-text text-transparent mb-1`}
                    >
                      {member.role}
                    </p>
                    <p className="text-gray-500 text-sm">{member.school}</p>
                  </div>

                  <p className="text-gray-600 leading-relaxed mb-6">{member.bio}</p>

                  <div className="mb-6">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Expertise</h4>
                    <div className="flex flex-wrap gap-2">
                      {member.skills.map((skill, skillIndex) => (
                        <Badge key={skillIndex} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-8">
              <Heart className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-8">Our Shared Vision</h2>
            <p className="text-xl text-gray-600 leading-relaxed mb-8">
              We believe that technology should serve humanity's greatest challenges. Born from witnessing the struggles
              of farmers and the growing global hunger crisis, we're committed to creating AI solutions that make a real
              difference in the world.
            </p>
            <p className="text-lg text-gray-600 leading-relaxed">
              Every line of code we write, every algorithm we train, and every feature we build is guided by one simple
              principle: helping farmers grow more food with fewer resources to feed our growing world.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Ready to Join Our Mission?</h2>
          <p className="text-xl text-green-100 mb-8 max-w-3xl mx-auto">
            Experience the future of farming with our AI-powered solutions
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="text-lg px-8 py-6 bg-white text-green-600 hover:bg-gray-50"
            >
              <Link href="/app.html">Try Water Optimization</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 border-2 border-white text-white hover:bg-white hover:text-green-600 bg-transparent"
            >
              <Link href="/contact">Get in Touch</Link>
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
            <p>&copy; 2025 PlotAI. Ending global hunger through smart farming technology.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
