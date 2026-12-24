// Downloads a freely licensed picture for every object to public/images and writes
// their credits to public/js/data/images.js. Run by .github/workflows/images.yml.
//
// The picture is the main picture of the object's Wikipedia article. To use another
// one, add {"file": "name on Wikimedia Commons"} to image-sources.json. With
// {"search": "words"} the log lists matching files on Commons to choose from.
// Needs Node 22 and ImageMagick.

import {execFileSync} from "node:child_process"
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs"
import {getSkyObjects} from "../public/js/data/sky-objects.js"

const IMAGES = "public/images"
const CREDITS = "public/js/data/images.js"
const HEADERS = {"User-Agent": "NightskyViews/1.0 (https://github.com/veikkosalminen/sky)"}
const FREE_LICENSE = /^(CC0|CC BY|Public domain|PD|Attribution|No restrictions|Copyrighted free use|FAL)/i

const sources = JSON.parse(readFileSync("scripts/image-sources.json", "utf8"))
const previous = existsSync(CREDITS) ? (await import("../" + CREDITS)).IMAGES : {}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function get(url) {
    for (let attempt = 1; ; attempt++) {
        const response = await fetch(url, {headers: HEADERS})
        if (response.ok) return response
        if (attempt === 5 || ![429, 500, 502, 503].includes(response.status)) throw new Error(`HTTP ${response.status} ${url}`)
        await sleep((Number(response.headers.get("retry-after")) || attempt * 5) * 1000)
    }
}

async function query(host, params) {
    const search = new URLSearchParams({action: "query", format: "json", formatversion: 2, redirects: 1, ...params})
    for (let attempt = 1; ; attempt++) {
        const {query, error} = await (await get(`https://${host}/w/api.php?${search}`)).json()
        if (!error) return query?.pages ?? []
        if (attempt === 5) throw new Error(error.info)
        await sleep(attempt * 5000)
    }
}

function toText(html = "") {
    const entities = {amp: "&", quot: '"', lt: "<", gt: ">", nbsp: " ", "#39": "'", "#039": "'"}
    return html.replace(/<[^>]*>/g, " ").replace(/&(#?\w+);/g, (all, name) => entities[name] ?? all).replace(/\s+/g, " ").trim()
}

async function searchImages(words) {
    const pages = await query("commons.wikimedia.org", {
        generator: "search", gsrsearch: `${words} filetype:bitmap`, gsrnamespace: 6, gsrlimit: 25,
        prop: "imageinfo", iiprop: "size|extmetadata",
    })
    return pages.sort((a, b) => a.index - b.index).map(({title, imageinfo: [{width, height, extmetadata}]}) =>
        `    ${title} | ${width}x${height} | ${toText(extmetadata.LicenseShortName?.value)} | ${toText(extmetadata.ImageDescription?.value).slice(0, 110)}`)
}

async function fetchImage(name, wikiPage) {
    const words = sources[name]?.search
    if (words) throw new Error(`choose a file\n${(await searchImages(words)).join("\n")}`)

    const file = sources[name]?.file
        ?? (await query("en.wikipedia.org", {titles: decodeURIComponent(wikiPage), prop: "pageimages", piprop: "name", pilicense: "free"}))[0]?.pageimage
    if (!file) throw new Error("article has no free picture")

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
    const large = `${IMAGES}/${slug}.webp`
    const small = `${IMAGES}/${slug}-small.webp`
    const title = file.replaceAll("_", " ")
    if (previous[name]?.file === title && existsSync(large)) return previous[name]

    const [page] = await query("commons.wikimedia.org", {
        titles: `File:${file}`, prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: 1280,
    })
    const info = page.imageinfo?.[0]
    if (!info) throw new Error(`not on Commons: ${file}`)

    const meta = info.extmetadata
    const license = toText(meta.LicenseShortName?.value)
    if (!FREE_LICENSE.test(license)) throw new Error(`license "${license}": ${file}`)

    const original = `/tmp/${slug}`
    writeFileSync(original, Buffer.from(await (await get(info.thumburl ?? info.url)).arrayBuffer()))
    const convert = (...args) => execFileSync("convert", [`${original}[0]`, "-auto-orient", "-background", "black", "-flatten", "-colorspace", "sRGB", "-strip", ...args])
    if (name === "Moon map") {
        // The map needs the moon to fill the picture
        convert("-fuzz", "12%", "-trim", "+repage", "-resize", "560x560!", "-quality", "80", large)
    } else {
        convert("-resize", "1000x1000>", "-quality", "78", large)
        convert("-resize", "200x200^", "-gravity", "center", "-extent", "200x200", "-quality", "75", small)
    }
    await sleep(300)

    return {
        slug,
        file: title,
        author: toText(meta.Artist?.value).slice(0, 120) || "Unknown",
        license,
        source: info.descriptionurl,
    }
}

mkdirSync(IMAGES, {recursive: true})
const {messier, others, planets, lunarTargets} = getSkyObjects()
const pages = [
    ...[...messier, ...others].map((object) => [object.name, object.wiki ?? `Messier_${object.name.substring(1)}`]),
    ...planets.map((object) => [object.name, object.wiki ?? object.name]),
    ...lunarTargets.map((object) => [object.name, object.wiki.split("/wiki/")[1]]),
    ["Moon map", "Moon"],
]

const credits = {}
const failures = []
for (const [name, wikiPage] of pages) {
    try {
        credits[name] = await fetchImage(name, wikiPage)
        console.log(`${name}: ${credits[name].file} (${credits[name].license})`)
    } catch (error) {
        failures.push(`${name}: ${error.message}`)
        if (previous[name]) credits[name] = previous[name]
    }
}

writeFileSync(CREDITS, `// Generated by scripts/fetch-images.mjs\nexport const IMAGES = ${JSON.stringify(credits, null, 4)}\n`)
console.log(`\n${Object.keys(credits).length} pictures, ${failures.length} failed`)
console.log(failures.join("\n"))
