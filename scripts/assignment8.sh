#!/bin/bash

export APP_IP=10.88.100.0
export STORAGE_IP=10.88.100.1
export COMPUTE_IP_1=10.88.100.2
export COMPUTE_PORT_1=3002
export COMPUTE_IP_2=10.88.100.4
export COMPUTE_PORT_2=3004
export MQUEUE_IP=10.88.100.99

podman run -d --ip $MQUEUE_IP -e "MQUEUE_*" \
   --network bridge --cgroups=disabled \
   -v ./://home/dev -w //home/dev docker.io/library/node npm run start:mqueue

sleep 5 # hack to make sure mqueue is actually running by the time the two computes try to connect with it.

podman run -d --ip $STORAGE_IP -e "STORAGE_*" \
  --network bridge --cgroups=disabled \
  -v ./://home/dev -w //home/dev docker.io/library/node npm run start:storage
podman run -d --ip $COMPUTE_IP_1  -e "STORAGE_*" -e "MQUEUE_*" \
  -e "COMPUTE_IP=$COMPUTE_IP_1" -e "COMPUTE_PORT=$COMPUTE_PORT_1"\
  --network bridge --cgroups=disabled \
  -v ./://home/dev -w //home/dev docker.io/library/node npm run start:compute
podman run -d --ip $COMPUTE_IP_2 -e "STORAGE_*" -e "MQUEUE_*" \
  -e "COMPUTE_IP=$COMPUTE_IP_2" -e "COMPUTE_PORT=$COMPUTE_PORT_2"\
  --network bridge --cgroups=disabled \
  -v ./://home/dev -w //home/dev docker.io/library/node npm run start:compute
podman run -d --ip $APP_IP -p 3456:3000 -e "APP_*" -e "COMPUTE_*" \
  --network bridge --cgroups=disabled \
  -v ./://home/dev -w //home/dev docker.io/library/node npm run start:sheets
