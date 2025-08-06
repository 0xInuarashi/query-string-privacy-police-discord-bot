// http.js
const http = require('http');
const url = require('url');
const { cleanUrl, TRACKING_PARAMS, MONITORED_DOMAINS } = require('./tools.js');

function startWebServer(port = 3000) {
    const server = http.createServer((req, res) => {
        const parsedUrl = url.parse(req.url, true);
        const path = parsedUrl.pathname;
        
        // Set CORS headers to allow requests from any origin
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
        
        // Handle OPTIONS request for CORS preflight
        if (req.method === 'OPTIONS') {
            res.statusCode = 204;
            res.end();
            return;
        }
        
        // Serve the main page
        if (path === '/' && req.method === 'GET') {
            res.setHeader('Content-Type', 'text/html');
            res.end(generateHtmlPage());
            return;
        }
        
        // Handle API request to clean URL
        if (path === '/clean' && req.method === 'GET') {
            const targetUrl = parsedUrl.query.url;
            
            if (!targetUrl) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Missing URL parameter' }));
                return;
            }
            
            try {
                // Parse the URL
                const urlObj = new URL(targetUrl);
                
                // Check if this is a domain we monitor
                const isMonitored = MONITORED_DOMAINS.some(domain => 
                    urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain)
                );
                
                if (!isMonitored) {
                    res.statusCode = 200;
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify({ 
                        original: targetUrl,
                        cleaned: targetUrl,
                        changed: false,
                        message: 'Domain not monitored'
                    }));
                    return;
                }
                
                // Track which parameters were removed
                const removedParams = [];
                let hasTrackers = false;
                
                TRACKING_PARAMS.forEach(param => {
                    if (urlObj.searchParams.has(param)) {
                        removedParams.push({
                            name: param,
                            value: urlObj.searchParams.get(param)
                        });
                        urlObj.searchParams.delete(param);
                        hasTrackers = true;
                    }
                });
                
                const cleanedUrl = urlObj.toString();
                
                res.statusCode = 200;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({
                    original: targetUrl,
                    cleaned: cleanedUrl,
                    changed: hasTrackers,
                    removedParams: removedParams
                }));
            } catch (error) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify({ error: 'Invalid URL' }));
            }
            return;
        }
        
        // Handle 404
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain');
        res.end('Not Found');
    });
    
    server.listen(port, () => {
        console.log(`🌐 Web interface running at http://localhost:${port}`);
    });
    
    return server;
}

/**
 * Generates the HTML content for the main page of the web application.
 *
 * This function creates the HTML structure for the main page, including styles,
 * input fields, buttons, and sections for displaying results and errors. It also
 * dynamically inserts the monitored domains into the HTML.
 *
 * @returns {string} The complete HTML content for the main page.
 */
function generateHtmlPage() {
    // Generate the domain tags HTML before inserting into the template
    const domainTagsHtml = MONITORED_DOMAINS.map(domain => 
        `<span class="domain-tag">${domain}</span>`
    ).join('');
    
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Bust-a-Tracker - Remove URL Tracking Parameters</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            color: #333;
        }
        h1 {
            color: #2c3e50;
            text-align: center;
        }
        .container {
            background-color: #f9f9f9;
            border-radius: 8px;
            padding: 20px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .input-group {
            display: flex;
            margin-bottom: 20px;
        }
        input[type="text"] {
            flex: 1;
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 4px 0 0 4px;
            font-size: 16px;
        }
        button {
            padding: 10px 15px;
            background-color: #3498db;
            color: white;
            border: none;
            border-radius: 0 4px 4px 0;
            cursor: pointer;
            font-size: 16px;
        }
        button:hover {
            background-color: #2980b9;
        }
        .result {
            margin-top: 20px;
            padding: 15px;
            background-color: #e8f4fc;
            border-radius: 4px;
            display: none;
        }
        .result-url {
            word-break: break-all;
            font-family: monospace;
            padding: 10px;
            background-color: #fff;
            border: 1px solid #ddd;
            border-radius: 4px;
        }
        .copy-btn {
            margin-top: 10px;
            background-color: #2ecc71;
            border-radius: 4px;
            width: 100%;
        }
        .copy-btn:hover {
            background-color: #27ae60;
        }
        .tracked-params {
            margin-top: 15px;
            background-color: #fff8e1;
            padding: 10px;
            border-radius: 4px;
        }
        .param-item {
            font-family: monospace;
            margin: 5px 0;
        }
        .domains-section {
            margin-top: 30px;
        }
        .domains-list {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
        }
        .domain-tag {
            background-color: #e8f4fc;
            padding: 5px 10px;
            border-radius: 4px;
            font-size: 14px;
        }
        .error {
            color: #e74c3c;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <h1>🧹 Bust-a-Tracker</h1>
    <div class="container">
        <h2>Clean Tracking Parameters from URLs</h2>
        <div class="input-group">
            <input type="text" id="url-input" placeholder="Paste URL with tracking parameters" required>
            <button onclick="cleanUrl()">Clean URL</button>
        </div>
        
        <div id="result" class="result">
            <h3>Cleaned URL:</h3>
            <div id="result-url" class="result-url"></div>
            <button class="copy-btn" onclick="copyToClipboard()">Copy to Clipboard</button>
            
            <div id="tracked-params" class="tracked-params" style="display: none;">
                <h3>Removed Tracking Parameters:</h3>
                <div id="params-list"></div>
            </div>
        </div>
        
        <div id="error-message" class="error" style="display: none;"></div>
        
        <div class="domains-section">
            <h3>Supported Platforms</h3>
            <div class="domains-list">
                ${domainTagsHtml}
            </div>
            
            <h3>About</h3>
            <p>Bust-a-Tracker removes tracking parameters from URLs to protect your privacy. 
               When you share links from social media platforms, they often include parameters 
               that can be used to track your online activity.</p>
            <p>This tool cleans those parameters while keeping the link functional.</p>
        </div>
    </div>
    
    <script>
        function cleanUrl() {
            const urlInput = document.getElementById('url-input').value.trim();
            if (!urlInput) {
                showError('Please enter a URL');
                return;
            }
            
            // Hide any previous error
            document.getElementById('error-message').style.display = 'none';
            
            // Make request to the API
            fetch('/clean?url=' + encodeURIComponent(urlInput))
                .then(response => response.json())
                .then(data => {
                    if (data.error) {
                        showError(data.error);
                        return;
                    }
                    
                    // Show result
                    document.getElementById('result').style.display = 'block';
                    document.getElementById('result-url').textContent = data.cleaned;
                    
                    // Show removed parameters if any
                    const trackedParamsDiv = document.getElementById('tracked-params');
                    const paramsListDiv = document.getElementById('params-list');
                    
                    if (data.removedParams && data.removedParams.length > 0) {
                        paramsListDiv.innerHTML = '';
                        data.removedParams.forEach(param => {
                            const paramItem = document.createElement('div');
                            paramItem.className = 'param-item';
                            paramItem.innerHTML = \`<strong>\${param.name}</strong>: \${param.value}\`;
                            paramsListDiv.appendChild(paramItem);
                        });
                        trackedParamsDiv.style.display = 'block';
                    } else {
                        trackedParamsDiv.style.display = 'none';
                    }
                })
                .catch(error => {
                    showError('Error processing URL: ' + error.message);
                });
        }
        
        function showError(message) {
            const errorDiv = document.getElementById('error-message');
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            document.getElementById('result').style.display = 'none';
        }
        
        function copyToClipboard() {
            const resultUrl = document.getElementById('result-url');
            const textArea = document.createElement('textarea');
            textArea.value = resultUrl.textContent;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            const copyBtn = document.querySelector('.copy-btn');
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 2000);
        }
        
        // Allow pressing Enter to clean URL
        document.getElementById('url-input').addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                cleanUrl();
            }
        });
    </script>
</body>
</html>`;
}

module.exports = { startWebServer };
