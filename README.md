# URL Shortener – Frontend Demo & Architecture

## Project Overview
This project implements a simple, performant frontend for a URL shortener system. It allows users to create short links for any long URL, with support for custom aliases and expiration policies. Short URLs are managed efficiently in the browser and persist via LocalStorage.


##Project Demo link -> https://url-shortner-phi-self.vercel.app/


![alt text](<Screenshot from 2025-11-24 20-12-19.png>)
## Features
- **Custom Alias Support**: Users can create short codes of their choice (if available).
- **Expiration Policies**: Choose expiration (7, 30, 90 days) or never expire.
- **Efficient Storage**: Uses JavaScript map for O(1) lookup and LocalStorage for persistence.
- **Base62 Encoding**: Short codes are random 7-character strings using numbers and letters.
- **Auto-Cleanup**: URLs are deleted automatically after expiry using a periodic timer.
- **Responsive UI**: Works well on mobile and desktop browsers.

## How It Works
1. User submits a long URL using the web form.
2. Optionally, provides a custom alias and selects expiration.
3. URL shortener logic creates a unique code, validates for collisions, computes expiration, and saves the data.
4. Result shows the short code. Clicking the short code redirects to the original URL.
5. Application periodically checks for and removes expired URLs.

## Project Architecture
- **Frontend only**: Pure HTML, CSS, and JavaScript.
- **Storage**: In-memory Map for fast lookups and LocalStorage for persistence.
- **Expiration**: Each entry includes an expiration timestamp; a scheduled cleanup runs every 60 seconds.

## Data Model
```js
Map {
  shortCode: {
    longUrl: string
    createdAt: timestamp
    expiresAt: timestamp
  }
}
```
## Workflow
- **Shortening**: Validate input, check for custom alias collisions, generate code, store.
- **Lookup**: On click, find by code, check expiration, open long URL if valid.
- **Cleanup**: Timer checks and purges expired links.

## Scalability Considerations
While this demo runs entirely client-side for simplicity, a production-quality solution would layer in:
- Redis cache for high-throughput reads (~10,000 RPS)
- NoSQL database (e.g. DynamoDB) for scalable persistence
- Distributed counter service for collision-free code generation
- API Gateway for managed routing, security, and analytics

## Future Integration & Production Implementation (Summary)

### Scalable ID Generation
- Use distributed counters or sharded ID generators, encoded with Base62, for globally unique short codes.
- Backend ensures uniqueness and collision avoidance at scale.

### Robust Data Storage & Expiration
- Store mappings and metadata in a scalable NoSQL database (e.g. DynamoDB/Cassandra), with careful sharding for fast access.
- Cache hot URLs in-memory with Redis for ~10K requests per second.
- Apply TTL for automatic expiration; expired links are purged by backend workers.

### High Availability & Fast Redirects
- Introduce an API Gateway for routing, security, and scaling.
- Split responsibilities: microservices for creation, redirection, analytics.
- Use cache-lookups for instant redirects; fallback to database if needed.

### Advanced and Scalable Features
- Integrate analytics tracking (click counts) using dedicated event logging and reporting.
- Pre-generate blocks of short codes for burst traffic.
- Ensure consistency where required, while allowing eventual consistency for redirects.

### Security, Reliability & Operations
- Validate all URLs to block malicious content.
- Add authentication for user management and private URLs.
- Build in resilience automatic failover, monitoring, and backups.

## Getting Started
1. Clone the repo and open index.html in your browser.
2. Create short URLs directly in the web UI.
3. URLs persist across reloads thanks to LocalStorage.

## File Structure
```
│
├─ index.html      # Main app UI
├─ styles.css      # Styling
├─ script.js       # Logic & data management
├─ README.md       # This file
```
