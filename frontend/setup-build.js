import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const wrapperDir = path.join(__dirname, 'android', 'gradle', 'wrapper');
const wrapperJarPath = path.join(wrapperDir, 'gradle-wrapper.jar');

function downloadFile(url, targetPath) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(path.dirname(targetPath))) {
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    }

    const file = fs.createWriteStream(targetPath);
    
    function get(fileUrl) {
      https.get(fileUrl, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          get(response.headers.location);
          return;
        }

        if (response.statusCode !== 200) {
          reject(new Error(`Failed to download ${fileUrl}: Status code ${response.statusCode}`));
          return;
        }

        response.pipe(file);
        file.on('finish', () => {
          file.close(() => {
            console.log(`Successfully downloaded: ${targetPath}`);
            resolve();
          });
        });
      }).on('error', (err) => {
        fs.unlink(targetPath, () => {});
        reject(err);
      });
    }

    get(url);
  });
}

async function main() {
  console.log('--- Checking Gradle Wrapper Binary ---');
  if (!fs.existsSync(wrapperJarPath) || fs.statSync(wrapperJarPath).size === 0) {
    console.log('gradle-wrapper.jar is missing. Downloading gradle-wrapper.jar...');
    const jarUrl = 'https://raw.githubusercontent.com/gradle/gradle/v8.9.0/gradle/wrapper/gradle-wrapper.jar';
    try {
      await downloadFile(jarUrl, wrapperJarPath);
    } catch (err) {
      console.error('Failed to download from main URL, trying mirror...', err.message);
      const mirrorUrl = 'https://github.com/gradle/gradle/raw/master/gradle/wrapper/gradle-wrapper.jar';
      await downloadFile(mirrorUrl, wrapperJarPath);
    }
  } else {
    console.log('gradle-wrapper.jar exists.');
  }
}

main().catch(err => {
  console.error('Setup error:', err);
  process.exit(1);
});
