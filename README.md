# commp-verifier

A Cloudflare worker testing the performance of Piece CID (CommP) verification

## Initial setup

Download the 198MB test file from spspsp.io:

```
curl https://calibnet.pspsps.io/piece/bafkzcibfqcaiahaxfrixjhbu2eiif4l5l4jqqoo7yi2x7xfggy7wjqomh7ubd26axyka -o static/piece/bafkzcibfqcaiahaxfrixjhbu2eiif4l5l4jqqoo7yi2x7xfggy7wjqomh7ubd26axyka
```

## JavaScript + WASM verifier

### Test the worker locally

Start an HTTP server serving the static files in `static/` folder, e.g.

```
static-web-server -d static -p 3000
```

Then, in another terminal, start the Cloudflare worker in development mode:

```
cd verifier-js
wrangler dev
```

Then request the test file with content verification enabled:

```
curl http://localhost:8787/\?validate -o /dev/null
```

### Localhost speeds

Content verification enabled - 9.4 KB/s:

```
❯ curl http://localhost:8787/\?validate -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  198M    0  198M    0     0  9416k      0 --:--:--  0:00:21 --:--:-- 9463k
```

Content verification disabled - 16.2 MB/s:

```
❯ curl http://localhost:8787/ -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  198M  100  198M    0     0  16.2M      0  0:00:12  0:00:12 --:--:-- 8777k
```

## Initial status

### 198 MB 

Retrieving 198MB file stored on spspsp.io: avg. speed 33.4MB/s, file downloaded in 5 seconds.

```
❯ curl https://calibnet.pspsps.io/piece/bafkzcibfqcaiahaxfrixjhbu2eiif4l5l4jqqoo7yi2x7xfggy7wjqomh7ubd26axyka -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  198M  100  198M    0     0  33.4M      0  0:00:05  0:00:05 --:--:-- 32.9M
```

The first download from FilBeam with content-verification enabled (cache-miss) - avg. speed 7.5MB/s, file downloaded in 26 seconds.

```
❯ curl https://0xBa72cC366471486102620893327EA19465047A24.calibration.filbeam.io/bafkzcibfqcaiahaxfrixjhbu2eiif4l5l4jqqoo7yi2x7xfggy7wjqomh7ubd26axyka\?validate\=true -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  198M    0  198M    0     0  7538k      0 --:--:--  0:00:26 --:--:-- 7917k
```

The second download from FilBeam with content-verification enabled (cache-hit) - avg. speed 10.3MB/s, file downloaded in 19 seconds.

```
❯ curl https://0xBa72cC366471486102620893327EA19465047A24.calibration.filbeam.io/bafkzcibfqcaiahaxfrixjhbu2eiif4l5l4jqqoo7yi2x7xfggy7wjqomh7ubd26axyka\?validate\=true -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  198M    0  198M    0     0  10.3M      0 --:--:--  0:00:19 --:--:-- 10.6M
```

The third download with no verification - avg. speed 33.3MB/s, file downloaded in 5 seconds.

```
❯ curl https://0xBa72cC366471486102620893327EA19465047A24.calibration.filbeam.io/bafkzcibfqcaiahaxfrixjhbu2eiif4l5l4jqqoo7yi2x7xfggy7wjqomh7ubd26axyka -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  198M    0  198M    0     0  33.2M      0 --:--:--  0:00:05 --:--:-- 34.2M
```

### 999 MB file

Retrieving 999MB file stored on spspsp.io: avg. speed 18.2MB/s, file downloaded in 54 seconds.

```
❯ curl https://calibnet.pspsps.io/piece/bafkzcibfqcamacaztrzrnrojar7ndph3kcvnenwcemnhgk5b2y2fwpc5rwo2k6nftega -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  999M  100  999M    0     0  18.2M      0  0:00:54  0:00:54 --:--:-- 9819k
```

The first download from FilBeam with content-verification enabled (cache-miss) - aborted after 37 seconds (245 MB downloaded & verified):

```
curl https://0xBa72cC366471486102620893327EA19465047A24.calibration.filbeam.io/bafkzcibfqcamacaztrzrnrojar7ndph3kcvnenwcemnhgk5b2y2fwpc5rwo2k6nftega\?validate\=true -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  245M    0  245M    0     0  6743k      0 --:--:--  0:00:37 --:--:-- 7023k
```

Download with no content verification:

```
❯ curl https://0xBa72cC366471486102620893327EA19465047A24.calibration.filbeam.io/bafkzcibfqcamacaztrzrnrojar7ndph3kcvnenwcemnhgk5b2y2fwpc5rwo2k6nftega -o /dev/null
  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  999M    0  999M    0     0  26.2M      0 --:--:--  0:00:38 --:--:-- 25.5M
```
