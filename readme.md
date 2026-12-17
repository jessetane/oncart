# OncArt!
https://oncart.org

NOTE: This project has been dormant since 2023. An archive is available at https://oncart.simple-machines.io.

## Deploying
First request access to the Google Cloud project (email info@oncart.org) and make sure your ssh key is available project-wide.

``` shell
ssh oncart.org
sudo -i
cd /opt/oncart/src
git pull && npm run build
```

If you made changes to a server component, make sure to restart the service:
``` shell
systemctl restart oncart
```
