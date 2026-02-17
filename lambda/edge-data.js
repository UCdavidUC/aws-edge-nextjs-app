// Lambda@Edge function for viewer request
// Node.js 24 with ES modules
// This adds custom headers and can modify requests before they reach origin

export const handler = async (event) => {
  const request = event.Records[0].cf.request;
  
  // Add custom header (optional - can be used for tracking or routing)
  request.headers['x-edge-processed'] = [{
    key: 'X-Edge-Processed',
    value: 'true'
  }];
  
  return request;
};
