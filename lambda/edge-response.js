// Lambda@Edge function for origin response
// Node.js 24 with ES modules
// This handles API requests and adds security headers

export const handler = async (event) => {
  const request = event.Records[0].cf.request;
  const response = event.Records[0].cf.response;
  const uri = request.uri;
  
  // Handle API endpoint for edge data
  if (uri === '/api/edge-data') {
    return {
      status: '200',
      statusDescription: 'OK',
      headers: {
        'content-type': [{
          key: 'Content-Type',
          value: 'application/json'
        }],
        'cache-control': [{
          key: 'Cache-Control',
          value: 'max-age=300'
        }],
        'strict-transport-security': [{
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000'
        }],
        'x-content-type-options': [{
          key: 'X-Content-Type-Options',
          value: 'nosniff'
        }]
      },
      body: JSON.stringify({
        message: 'Processed by Lambda@Edge with Node.js 24',
        timestamp: new Date().toISOString(),
        runtime: 'nodejs24.x',
        region: process.env.AWS_REGION || 'edge'
      })
    };
  }
  
  // Handle contact form submission
  if (uri === '/api/contact' && request.method === 'POST') {
    return {
      status: '200',
      statusDescription: 'OK',
      headers: {
        'content-type': [{
          key: 'Content-Type',
          value: 'application/json'
        }],
        'strict-transport-security': [{
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000'
        }]
      },
      body: JSON.stringify({
        success: true,
        message: 'Form submitted successfully'
      })
    };
  }
  
  // Add security headers to all responses
  if (response) {
    response.headers['strict-transport-security'] = [{
      key: 'Strict-Transport-Security',
      value: 'max-age=31536000'
    }];
    response.headers['x-content-type-options'] = [{
      key: 'X-Content-Type-Options',
      value: 'nosniff'
    }];
    response.headers['x-frame-options'] = [{
      key: 'X-Frame-Options',
      value: 'DENY'
    }];
    return response;
  }
  
  return request;
};
