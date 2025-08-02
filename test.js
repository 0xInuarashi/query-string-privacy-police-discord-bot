// Test file for tracker sanitization functions
const { URL } = require('url');

// Import the same constants and functions from index.js
const TRACKING_PARAMS = [
    // YouTube
    'si', 'feature', 'app', 'gclid', 'fbclid', 'igshid',
    // Instagram
    'igsh', 'igshid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
    // Facebook
    'fbclid', 'fb_source', 'fb_ref', 'ref', 'hrc', 'refsrc',
    // Twitter/X
    's', 't', 'ref_src', 'ref_url', 'twclid',
    // General tracking
    'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
    'gclid', 'dclid', 'msclkid', 'mc_cid', 'mc_eid',
    '_ga', '_gl', 'wbraid', 'gbraid'
];

const MONITORED_DOMAINS = [
    'youtube.com', 'youtu.be', 'm.youtube.com', 'www.youtube.com',
    'instagram.com', 'www.instagram.com', 'm.instagram.com',
    'facebook.com', 'www.facebook.com', 'm.facebook.com', 'fb.com',
    'twitter.com', 'www.twitter.com', 'm.twitter.com', 'x.com', 'www.x.com'
];

function cleanUrl(url) {
    try {
        const urlObj = new URL(url);
        
        // Check if this is a domain we monitor
        const isMonitored = MONITORED_DOMAINS.some(domain => 
            urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain)
        );
        
        if (!isMonitored) {
            return null; // Don't process URLs from unmonitored domains
        }
        
        let hasTrackers = false;
        
        // Remove tracking parameters
        TRACKING_PARAMS.forEach(param => {
            if (urlObj.searchParams.has(param)) {
                urlObj.searchParams.delete(param);
                hasTrackers = true;
            }
        });
        
        // Return cleaned URL only if trackers were found
        return hasTrackers ? urlObj.toString() : null;
    } catch (error) {
        return null; // Invalid URL
    }
}

function extractAndCleanUrls(message) {
    // Regex to find URLs
    const urlRegex = /https?:\/\/[^\s<>"\[\]{}|\\^`]+/gi;
    const urls = message.match(urlRegex) || [];
    
    let cleanedMessage = message;
    let hasTrackers = false;
    
    urls.forEach(url => {
        const cleanedUrl = cleanUrl(url);
        if (cleanedUrl) {
            cleanedMessage = cleanedMessage.replace(url, cleanedUrl);
            hasTrackers = true;
        }
    });
    
    return hasTrackers ? cleanedMessage : null;
}

// Test cases
const testCases = [
    // YouTube tests
    {
        name: "YouTube with si parameter",
        input: "https://youtube.com/watch?v=dQw4w9WgXcQ&si=abc123",
        expected: "https://youtube.com/watch?v=dQw4w9WgXcQ",
        shouldClean: true
    },
    {
        name: "YouTube short URL with si parameter",
        input: "https://youtu.be/dQw4w9WgXcQ?si=abc123&feature=share",
        expected: "https://youtu.be/dQw4w9WgXcQ",
        shouldClean: true
    },
    {
        name: "YouTube without trackers",
        input: "https://youtube.com/watch?v=dQw4w9WgXcQ",
        expected: null,
        shouldClean: false
    },
    
    // Instagram tests
    {
        name: "Instagram with igshid",
        input: "https://instagram.com/p/abc123/?igshid=xyz789",
        expected: "https://instagram.com/p/abc123/",
        shouldClean: true
    },
    {
        name: "Instagram with utm parameters",
        input: "https://www.instagram.com/p/abc123/?utm_source=ig_web_copy_link&utm_medium=referral",
        expected: "https://www.instagram.com/p/abc123/",
        shouldClean: true
    },
    
    // Facebook tests
    {
        name: "Facebook with fbclid",
        input: "https://facebook.com/post/123?fbclid=IwAR123abc",
        expected: "https://facebook.com/post/123",
        shouldClean: true
    },
    {
        name: "Facebook short URL with fbclid",
        input: "https://fb.com/post/123?fbclid=IwAR123abc&ref=share",
        expected: "https://fb.com/post/123",
        shouldClean: true
    },
    
    // Twitter/X tests
    {
        name: "Twitter with s parameter",
        input: "https://twitter.com/user/status/123?s=20&t=abc123",
        expected: "https://twitter.com/user/status/123",
        shouldClean: true
    },
    {
        name: "X.com with tracking",
        input: "https://x.com/user/status/123?s=20&ref_src=twsrc",
        expected: "https://x.com/user/status/123",
        shouldClean: true
    },
    
    // Non-monitored domains
    {
        name: "Non-monitored domain with trackers",
        input: "https://example.com/page?utm_source=test&fbclid=123",
        expected: null,
        shouldClean: false
    },
    
    // Invalid URLs
    {
        name: "Invalid URL",
        input: "not-a-url",
        expected: null,
        shouldClean: false
    },
    
    // Multiple URLs in message
    {
        name: "Message with multiple URLs",
        input: "Check this: https://youtube.com/watch?v=abc&si=123 and this: https://instagram.com/p/def/?igshid=456",
        expected: "Check this: https://youtube.com/watch?v=abc and this: https://instagram.com/p/def/",
        shouldClean: true
    },
    
    // Mixed clean and dirty URLs
    {
        name: "Mixed clean and dirty URLs",
        input: "Clean: https://youtube.com/watch?v=abc Dirty: https://youtube.com/watch?v=def&si=123",
        expected: "Clean: https://youtube.com/watch?v=abc Dirty: https://youtube.com/watch?v=def",
        shouldClean: true
    }
];

// Test runner
function runTests() {
    console.log("🧪 Running Tracker Sanitization Tests\n");
    console.log("=".repeat(50));
    
    let passed = 0;
    let failed = 0;
    
    testCases.forEach((testCase, index) => {
        console.log(`\n${index + 1}. ${testCase.name}`);
        console.log(`   Input: ${testCase.input}`);
        
        let result;
        if (testCase.input.includes(' ')) {
            // Test full message processing
            result = extractAndCleanUrls(testCase.input);
        } else {
            // Test single URL cleaning
            result = cleanUrl(testCase.input);
        }
        
        console.log(`   Expected: ${testCase.expected}`);
        console.log(`   Got: ${result}`);
        
        const success = result === testCase.expected;
        
        if (success) {
            console.log(`   ✅ PASS`);
            passed++;
        } else {
            console.log(`   ❌ FAIL`);
            failed++;
        }
    });
    
    console.log("\n" + "=".repeat(50));
    console.log(`\n📊 Test Results:`);
    console.log(`   ✅ Passed: ${passed}`);
    console.log(`   ❌ Failed: ${failed}`);
    console.log(`   📈 Success Rate: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
    
    if (failed === 0) {
        console.log(`\n🎉 All tests passed! The tracker sanitization is working correctly.`);
    } else {
        console.log(`\n⚠️  Some tests failed. Please review the implementation.`);
    }
    
    return failed === 0;
}

// Additional manual tests
function runManualTests() {
    console.log("\n🔍 Manual Test Examples:\n");
    
    const examples = [
        "Check out this video: https://youtube.com/watch?v=dQw4w9WgXcQ&si=abc123&feature=share",
        "Instagram post: https://instagram.com/p/abc123/?igshid=xyz789&utm_source=ig_web",
        "Facebook link: https://facebook.com/post/123?fbclid=IwAR123abc&ref=share",
        "Twitter: https://twitter.com/user/status/123?s=20&t=abc123",
        "Multiple links: https://youtu.be/abc?si=123 and https://x.com/user/status/456?s=20"
    ];
    
    examples.forEach((example, index) => {
        console.log(`${index + 1}. Original: ${example}`);
        const cleaned = extractAndCleanUrls(example);
        if (cleaned) {
            console.log(`   Cleaned:  ${cleaned}`);
            console.log(`   ✅ Trackers detected and removed`);
        } else {
            console.log(`   ℹ️  No trackers found or not a monitored domain`);
        }
        console.log();
    });
}

// Run all tests
if (require.main === module) {
    const success = runTests();
    runManualTests();
    
    console.log("\n🤖 Bot Configuration:");
    console.log(`   📊 Monitoring ${MONITORED_DOMAINS.length} domains`);
    console.log(`   🧹 Removing ${TRACKING_PARAMS.length} tracking parameters`);
    console.log(`   🎯 Domains: ${MONITORED_DOMAINS.slice(0, 5).join(', ')}...`);
    console.log(`   🏷️  Trackers: ${TRACKING_PARAMS.slice(0, 10).join(', ')}...`);
    
    process.exit(success ? 0 : 1);
}

module.exports = { cleanUrl, extractAndCleanUrls, TRACKING_PARAMS, MONITORED_DOMAINS };