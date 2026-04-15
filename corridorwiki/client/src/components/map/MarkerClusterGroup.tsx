import { createLayerComponent } from '@react-leaflet/core';
import type { LeafletContextInterface } from '@react-leaflet/core';
import type { LeafletElement } from '@react-leaflet/core';
import L from 'leaflet';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import type { PropsWithChildren } from 'react';

export interface MarkerClusterGroupProps
  extends L.MarkerClusterGroupOptions,
    PropsWithChildren {
  // react-leaflet layer props
  pane?: string;
  attribution?: string;
}

/**
 * Wrapper around leaflet.markercluster for react-leaflet v5.
 * Renders children (Marker components) inside the cluster group.
 */
const MarkerClusterGroup = createLayerComponent<
  L.MarkerClusterGroup,
  MarkerClusterGroupProps
>(
  (props, context: LeafletContextInterface): LeafletElement<L.MarkerClusterGroup> => {
    const { children: _children, ...options } = props;
    const instance = new L.MarkerClusterGroup(options);
    return {
      instance,
      context: { ...context, layerContainer: instance },
    };
  },
  (_instance, _props, _prevProps) => {
    // Options are static for now; no dynamic update needed.
  },
);

export default MarkerClusterGroup;
