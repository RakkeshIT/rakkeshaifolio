'use client'
import React, { useRef } from 'react'
import CommunityHero from './CommunityHero'
import AboutSection from './AboutSection'
import OwnersSection from './OwnersSection'
import CommunityEndSection from './CommunityEndSection'
import Programs from './Programs'

const MyCommunityPage = () => {
  const programRef = useRef<HTMLDivElement>(null!)
  return (
    <div>
     <CommunityHero section={{programRef}}/>
     <AboutSection/>
     <OwnersSection/>
     <div ref={programRef}>
     <Programs />

     </div>
     <CommunityEndSection/>
    </div>
  )
}

export default MyCommunityPage