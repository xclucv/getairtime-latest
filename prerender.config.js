module.exports = {
    routes: ["/", "/about", "/contact"],
    outDir: "static-pages",
    serveDir: "build",
    flatOutput: false, // Optional: true for about.html, false for about/index.html
    skipPrerenderSelector: '[data-skip-prerender]'
};