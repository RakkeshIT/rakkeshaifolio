'use client'
import WebinarCards from './WebinarCards'
import WebinarHome from './WebinarHome'
import React, { useRef } from 'react'

const WebinarIntro = () => {
  const cardRef = useRef<HTMLDivElement>(null!)
  return (
    <div>
        <WebinarHome section={{cardRef}}/>
        <div ref={cardRef}>
        <WebinarCards />
        </div>
    </div>
  )
}

export default WebinarIntro