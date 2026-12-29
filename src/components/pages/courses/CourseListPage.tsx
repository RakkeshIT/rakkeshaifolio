'use client'
import CourseCard from './CourseCard'
import Hero3D from './Hero3D'
import React, { useRef } from 'react'

const CourseList = () => {
  const courseRef = useRef<HTMLDivElement>(null!)
  return (
    <div>
      <Hero3D section={{ courseRef }} />

      <div ref={courseRef}>
        <CourseCard />

      </div>
    </div>
  )
}

export default CourseList