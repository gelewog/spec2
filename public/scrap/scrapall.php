<?php
require_once 'simple_html_dom.php';

// URLs
$deviceUrl = "https://phonedb.net/index.php?m=device&id=7750&d=detailed_specs";
$galleryUrl = "https://phonedb.net/index.php?m=gallery&id=7750";

// Function to scrape using file_get_contents
function scrapeWithFileGetContents($url) {
    $options = [
        'http' => [
            'header' => "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36\r\n" .
                        "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9\r\n" .
                        "Accept-Language: en-US,en;q=0.9\r\n" .
                        "Connection: keep-alive\r\n",
            'method' => 'GET',
            'ignore_errors' => true
        ],
        'ssl' => [
            'verify_peer' => false,
            'verify_peer_name' => false
        ]
    ];
    
    $context = stream_context_create($options);
    $htmlContent = @file_get_contents($url, false, $context);
    
    if ($htmlContent === false) {
        $error = error_get_last();
        throw new Exception("file_get_contents failed: " . $error['message']);
    }
    
    return $htmlContent;
}

// Function to scrape using cURL
function scrapeWithCurl($url) {
    $ch = curl_init();
    
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_USERAGENT, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_ENCODING, 'gzip');
    
    $headers = [
        'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language: en-US,en;q=0.5',
        'Connection: keep-alive'
    ];
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);
    
    $htmlContent = curl_exec($ch);
    
    if (curl_errno($ch)) {
        $error = curl_error($ch);
        curl_close($ch);
        throw new Exception("cURL error: " . $error);
    }
    
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($httpCode !== 200) {
        curl_close($ch);
        throw new Exception("HTTP request failed with code $httpCode");
    }
    
    curl_close($ch);
    return $htmlContent;
}

// Function to download image using cURL
function downloadImage($url, $savePath) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
    curl_setopt($ch, CURLOPT_USERAGENT, 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
    curl_setopt($ch, CURLOPT_BINARYTRANSFER, true);
    
    $data = curl_exec($ch);
    
    if (curl_errno($ch)) {
        $error = curl_error($ch);
        curl_close($ch);
        throw new Exception("cURL download error: " . $error);
    }
    
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    if ($httpCode !== 200) {
        curl_close($ch);
        throw new Exception("HTTP download failed with code $httpCode");
    }
    
    curl_close($ch);
    file_put_contents($savePath, $data);
}

// Main device scraping function
function scrapeDeviceData($htmlContent) {
    $html = str_get_html($htmlContent);
    
    if (!$html) {
        throw new Exception("Failed to parse HTML");
    }

    $data = [
        'device_name' => '',
        'main_image' => [
            'src' => '',
            'alt' => ''
        ],
        'features' => [],
        'sections' => []
    ];

    // Get device name from h1
    $h1 = $html->find('h1', 0);
    if ($h1) {
        $data['device_name'] = trim($h1->plaintext);
    }

    // Get main image (first img in the center-aligned div)
    $mainImgDiv = $html->find('div[style*=text-align : center]', 2);
    if ($mainImgDiv) {
        $mainImg = $mainImgDiv->find('img', 0);
        if ($mainImg) {
            $data['main_image'] = [
                'src' => $mainImg->src,
                'alt' => $mainImg->alt
            ];
        }
    }

    // Get all feature icons (images with links that have anchors)
    $featureIcons = $html->find('a[href^=#] img');
    foreach ($featureIcons as $icon) {
        $data['features'][] = [
            'src' => $icon->src,
            'alt' => $icon->alt,
            'title' => $icon->title
        ];
    }

    // Extract sections
    $currentSection = null;
    $tables = $html->find('table[style*=width : 98%]');
    
    if (!empty($tables)) {
        foreach ($tables as $table) {
            $rows = $table->find('tr');
            
            foreach ($rows as $row) {
                // Check for section headers
                $colspanTd = $row->find('td[colspan=2]', 0);
                if ($colspanTd) {
                    $sectionTitle = $row->find('h4, h5', 0);
                    if ($sectionTitle) {
                        if ($currentSection && !empty($currentSection['items'])) {
                            $data['sections'][] = $currentSection;
                        }
                        $currentSection = [
                            'name' => trim($sectionTitle->plaintext),
                            'items' => []
                        ];
                    }
                } else {
                    // Regular data rows
                    $cells = $row->find('td');
                    if (count($cells) == 2 && $currentSection) {
                        $key = trim($cells[0]->plaintext);
                        $key = rtrim($key, ':');
                        $value = trim($cells[1]->plaintext);
                        
                        // Remove info icon text if present
                        $infoIcon = $cells[1]->find('img[src*=info_gray.gif]', 0);
                        if ($infoIcon && substr($value, -strlen($infoIcon->alt)) === $infoIcon->alt) {
                            $value = trim(substr($value, 0, -strlen($infoIcon->alt)));
                        }
                        
                        if ($key && $value) {
                            $currentSection['items'][] = [
                                'key' => $key,
                                'value' => $value
                            ];
                        }
                    }
                }
            }
        }
        
        // Add the last section if it exists
        if ($currentSection && !empty($currentSection['items'])) {
            $data['sections'][] = $currentSection;
        }
    }

    $html->clear();
    unset($html);
    
    return $data;
}

// Main gallery scraping function
// Main gallery scraping function
function scrapeGalleryData($htmlContent) {
    $html = str_get_html($htmlContent);
    
    if (!$html) {
        throw new Exception("Failed to parse HTML");
    }

    $data = [
        'metadata' => '',
        'images' => []
    ];

    // Extract metadata
    $canvasDiv = $html->find('div.canvas div', 0);
    if ($canvasDiv) {
        $text = trim($canvasDiv->plaintext);
        if (preg_match('/^(.+?)\s*\.\s*Click on the center image/', $text, $matches)) {
            $data['metadata'] = trim($matches[1]);
        }
    }

    // Extract gallery images
    $imgs = $html->find('img');
    foreach ($imgs as $img) {
        $src = $img->src;
        if (strpos($src, 'gallery') !== false) {
            $alt = trim($img->alt);
            $href = $img->parent()->href ?? '';
            $title = $img->parent()->title ?? '';
            
            // Generate big image path regardless of href
            $filename = basename($src);
            $big_src = dirname($src) . '/big/' . $filename;
            
            $data['images'][] = [
                'src' => $src,
                'alt' => $alt,
                'href' => $href,
                'title' => $title,
                'big_src' => $big_src  // Always include the big image path
            ];
        }
    }

    $html->clear();
    unset($html);
    
    return $data;
}

// Main execution
try {
    // Scrape device page
    try {
        $deviceHtml = scrapeWithFileGetContents($deviceUrl);
    } catch (Exception $e) {
        echo "file_get_contents failed for device: " . $e->getMessage() . "\n";
        echo "Falling back to cURL...\n";
        $deviceHtml = scrapeWithCurl($deviceUrl);
    }

    $deviceData = scrapeDeviceData($deviceHtml);

    // Scrape gallery page
    try {
        $galleryHtml = scrapeWithFileGetContents($galleryUrl);
    } catch (Exception $e) {
        echo "file_get_contents failed for gallery: " . $e->getMessage() . "\n";
        echo "Falling back to cURL...\n";
        $galleryHtml = scrapeWithCurl($galleryUrl);
    }

    $galleryData = scrapeGalleryData($galleryHtml);

    // Combine data
    $fullData = $deviceData;
    $fullData['gallery'] = $galleryData;

    // Save combined to JSON
    file_put_contents('phonedb_combined_data.json', json_encode($fullData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    echo "Combined data saved to phonedb_combined_data.json\n";

    // Save specs to CSV
    $flatData = [];
    foreach ($deviceData['sections'] as $section) {
        foreach ($section['items'] as $item) {
            $flatData[] = [
                'Section' => $section['name'],
                'Key' => $item['key'],
                'Value' => $item['value']
            ];
        }
    }
    
    if (!empty($flatData)) {
        $csvFile = fopen('phonedb_specs.csv', 'w');
        fputcsv($csvFile, ['Section', 'Key', 'Value']);
        foreach ($flatData as $row) {
            fputcsv($csvFile, $row);
        }
        fclose($csvFile);
        echo "Specs saved to phonedb_specs.csv\n";
    }

    // Create gallery folder if not exists
    if (!file_exists('gallery')) {
        mkdir('gallery', 0777, true);
    }

   // Download gallery images
$baseUrl = 'https://phonedb.net/';
foreach ($galleryData['images'] as $image) {
    // Download thumbnail
    $fullSrc = $baseUrl . ltrim($image['src'], '/');
    $filename = basename($image['src']);
    $savePath = 'gallery/' . $filename;
    try {
        downloadImage($fullSrc, $savePath);
        echo "Downloaded thumbnail: $savePath\n";
    } catch (Exception $e) {
        echo "Failed to download $fullSrc: " . $e->getMessage() . "\n";
    }
    
    // Download big image - always try to download from the generated path
    if (!empty($image['big_src'])) {
        $fullBigSrc = $baseUrl . ltrim($image['big_src'], '/');
        $bigFilename = 'big_' . basename($image['big_src']);
        $bigSavePath = 'gallery/' . $bigFilename;
        try {
            downloadImage($fullBigSrc, $bigSavePath);
            echo "Downloaded big image: $bigSavePath\n";
        } catch (Exception $e) {
            echo "Failed to download $fullBigSrc: " . $e->getMessage() . "\n";
        }
    }
}
    // Display preview for device
    echo "\nDevice Name: " . $deviceData['device_name'] . "\n";
    echo "Main Image: " . $deviceData['main_image']['src'] . "\n";
    echo "Main Image Alt: " . $deviceData['main_image']['alt'] . "\n";
    
    if (!empty($deviceData['features'])) {
        echo "\nFeatures (first 5):\n";
        foreach (array_slice($deviceData['features'], 0, 5) as $feature) {
            echo "Icon: " . $feature['src'] . "\n";
            echo "Alt: " . $feature['alt'] . "\n";
            echo "Title: " . $feature['title'] . "\n";
            echo "---\n";
        }
    } else {
        echo "\nNo features found\n";
    }

    echo "\nPreview of specs (first 5 entries):\n";
    foreach (array_slice($flatData, 0, 5) as $row) {
        echo "Section: {$row['Section']}, Key: {$row['Key']}, Value: {$row['Value']}\n";
    }

    // Display preview for gallery
    echo "\nGallery Metadata: " . $galleryData['metadata'] . "\n";
    
    if (!empty($galleryData['images'])) {
        echo "\nGallery Images:\n";
        foreach ($galleryData['images'] as $image) {
            echo "Src: " . $image['src'] . "\n";
            echo "Alt: " . $image['alt'] . "\n";
            echo "Href: " . $image['href'] . "\n";
            echo "Title: " . $image['title'] . "\n";
            echo "Big Src: " . $image['big_src'] . "\n";
            echo "---\n";
        }
    } else {
        echo "\nNo gallery images found\n";
    }

} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
    exit(1);
}
?>