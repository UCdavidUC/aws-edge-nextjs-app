'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function Home() {
  const [edgeInfo, setEdgeInfo] = useState<string>('')

  useEffect(() => {
    // Check if the page was served through Lambda@Edge by fetching current page
    fetch(window.location.href, { method: 'HEAD' })
      .then(res => {
        const lambdaEdgeHeader = res.headers.get('x-lambda-edge')
        if (lambdaEdgeHeader) {
          setEdgeInfo(lambdaEdgeHeader)
        } else {
          setEdgeInfo('Not processed by Lambda@Edge')
        }
      })
      .catch(() => setEdgeInfo('Unable to verify Lambda@Edge'))
  }, [])

  return (
    <>
      <section className="hero">
        <div className="hero-gradient"></div>
        <div className="hero-overlay">
          <div className="hero-text">
            <h1>Powering Tomorrow</h1>
            <p>Clean Energy for a Sustainable Future</p>
          </div>
        </div>
      </section>

      <div className="content">
        {edgeInfo && (
          <div className="edge-info" style={{ marginBottom: '2rem' }}>
            <strong>🚀 Lambda@Edge Status:</strong> {edgeInfo}
          </div>
        )}

        <div className="info-section">
          <h2>Why Renewable Energy?</h2>
          <p>
            Renewable energy is the key to a sustainable future. Solar, wind, and hydroelectric power 
            provide clean alternatives to fossil fuels, reducing carbon emissions and combating climate change.
          </p>
          <p>
            Our solutions help businesses and homeowners transition to renewable energy sources, 
            reducing costs while protecting the environment for future generations.
          </p>
        </div>

        <div className="info-section">
          <h2>Our Solutions</h2>
          <p>
            We offer comprehensive renewable energy solutions including solar panel installation, 
            wind turbine systems, and energy storage solutions. Our expert team provides end-to-end 
            support from consultation to installation and maintenance.
          </p>
        </div>

        <div style={{ marginTop: '2rem' }}>
          <Link href="/contact" className="cta-button">
            Request More Information
          </Link>
        </div>
      </div>
    </>
  )
}
