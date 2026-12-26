import path from "node:path";
import { Transform } from "node:stream";
import { fileURLToPath } from "node:url";

import gulp from "gulp";
import * as sass from "sass";
import postcss from "gulp-postcss";
import autoprefixer from "autoprefixer";
import cssnano from "cssnano";
import rename from "gulp-rename";
import plumber from "gulp-plumber";
import notify from "gulp-notify";
import size from "gulp-size";
import browserSyncModule from "browser-sync";

const browserSync = browserSyncModule.create();

// Error handling
const onError = function (err) {
    notify.onError({
        title: "Gulp",
        subtitle: "You done messed up, AA-Ron!",
        message: "Error: <%= error.message %>",
        sound: "Beep"
    })(err);
    this.emit('end');
};

const paths = {
    styles: {
        src: "assets/src/**/*.scss",
        dest: "assets/dist",
        productSrc: "product/src/**/*.css",
        productDest: "product/dist"
    }
};

// Sass
//
// Compiles each entry file (partials are skipped) with the Sass compiler
// directly. Compiling by path lets `quietDeps` tell Baseline's own partials
// from the packages in node_modules: deprecation warnings from those
// packages are muted, warnings from Baseline's own code still show.
function compileSass() {
    return new Transform({
        objectMode: true,
        transform(file, _encoding, callback) {
            if (file.isNull() || path.basename(file.path).startsWith('_')) {
                callback();
                return;
            }

            try {
                const result = sass.compile(file.path, {
                    loadPaths: [file.base],
                    quietDeps: true,
                    sourceMap: Boolean(file.sourceMap),
                    sourceMapIncludeSources: true
                });

                file.contents = Buffer.from(result.css);
                file.extname = '.css';

                if (result.sourceMap) {
                    const map = result.sourceMap;
                    map.file = file.relative;
                    map.sources = map.sources.map((source) =>
                        path.relative(file.base, fileURLToPath(source)).replace(/\\/g, '/')
                    );
                    file.sourceMap = map;
                }

                callback(null, file);
            } catch (error) {
                callback(error);
            }
        }
    });
}

// Dev
function dev() {
    return gulp
        .src(paths.styles.src, {sourcemaps: true})
        .pipe(plumber({errorHandler: onError}))
        .pipe(compileSass())
        .pipe(postcss([autoprefixer(), cssnano()]))
        .pipe(rename({
            basename: 'baseline',
            suffix: '.dev'
        }))
        .pipe(gulp.dest(paths.styles.dest, {sourcemaps: true}))
        .pipe(size({title: 'Dev', showFiles: true}))
        .pipe(browserSync.stream());
}

// Production
function build() {
    return gulp
        .src(paths.styles.src)
        .pipe(plumber({errorHandler: onError}))
        .pipe(compileSass())
        .pipe(postcss([autoprefixer(), cssnano()]))
        .pipe(rename({
            basename: 'baseline',
            suffix: '.min'
        }))
        .pipe(gulp.dest(paths.styles.dest))
        .pipe(size({title: 'Build', showFiles: true}))
        .pipe(browserSync.stream());
}

// Product CSS
function productBuild() {
    return gulp
        .src(paths.styles.productSrc)
        .pipe(plumber({errorHandler: onError}))
        .pipe(postcss([autoprefixer(), cssnano()]))
        .pipe(rename({
            basename: 'style',
            suffix: '.min'
        }))
        .pipe(gulp.dest(paths.styles.productDest))
        .pipe(size({title: 'productBuild', showFiles: true}))
        .pipe(browserSync.stream());
}

// Initialize browserSync
function watch() {
    browserSync.init({
        server: {
            baseDir: "./"
        }
    });
    // The demo page loads the minified file, so both builds follow the source.
    gulp.watch(paths.styles.src, gulp.parallel(dev, build));
    gulp.watch(paths.styles.productSrc, productBuild);
    gulp.watch("*.html").on('change', browserSync.reload);
    gulp.watch("product/js/*.js").on('change', browserSync.reload);
    gulp.watch("assets/*.html").on('change', browserSync.reload);
    gulp.watch('assets/demo/*.html').on('change', browserSync.reload);
    gulp.watch('*.json').on('change', browserSync.reload);
    gulp.watch('assets/*.json').on('change', browserSync.reload);
}

// Expose the tasks
export { watch, dev, build, productBuild as product };

// Run `gulp` from CLI
export default gulp.parallel(dev, build, productBuild, watch);
