/* Shared, dependency-free geometry for the interactive campus massing view. */
(function exposeCampusModel(globalScope) {
  const FLOOR_HEIGHT_METERS = 3.6;

  function average(values) {
    return values.reduce((total, value) => total + value, 0) / values.length;
  }

  function uniqueFootprint(footprint) {
    const points = footprint.slice();
    const first = points[0];
    const last = points.at(-1);
    if (first[0] === last[0] && first[1] === last[1]) points.pop();
    return points;
  }

  function buildCampusModel(data) {
    const centerLat = (data.bounds.minLat + data.bounds.maxLat) / 2;
    const centerLon = (data.bounds.minLon + data.bounds.maxLon) / 2;
    const metersPerLat = 111_320;
    const metersPerLon = 111_320 * Math.cos((centerLat * Math.PI) / 180);
    const toLocal = ([lat, lon], z = 0) => ({
      x: (lon - centerLon) * metersPerLon,
      y: (lat - centerLat) * metersPerLat,
      z,
    });
    // Hardware courtyard components, with approximate visual heights.
    const components = [{"parent": "design-west", "component": "podium", "footprint": [[22.532099, 113.93458922], [22.53233355, 113.93503099], [22.53270266, 113.93510312], [22.53271925, 113.93533238], [22.53270239, 113.93542046], [22.53221599, 113.93515389], [22.53189746, 113.93479991], [22.53193105, 113.93476479]], "baseHeight": 3.6, "topHeight": 10.8}, {"parent": "zhili-l3", "component": "deck", "footprint": [[22.53186339, 113.93541681], [22.53184666, 113.93534622], [22.53209825, 113.93548835], [22.5321486, 113.93547094], [22.53226593, 113.93563012], [22.53206441, 113.93582317], [22.53191354, 113.93564622]], "baseHeight": 3.1, "topHeight": 3.6}, {"parent": "zhili-l3", "component": "studio", "footprint": [[22.53204766, 113.93578784], [22.53194708, 113.93566399], [22.53213179, 113.93550612], [22.53223237, 113.93562997]], "baseHeight": 3.6, "topHeight": 8.6}, {"parent": "zhili-l3", "component": "glass", "footprint": [[22.53188017, 113.93541688], [22.53193054, 113.93538184], [22.53208147, 113.93548828], [22.53201429, 113.9355585]], "baseHeight": 3.6, "topHeight": 7}, {"parent": "design-west", "component": "column", "footprint": [[22.53194026, 113.93479216], [22.53195536, 113.93479222], [22.53195534, 113.93480809], [22.53194024, 113.93480803]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "design-west", "component": "column", "footprint": [[22.53202408, 113.93488067], [22.53203918, 113.93488074], [22.53203917, 113.93489661], [22.53202407, 113.93489654]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "design-west", "component": "column", "footprint": [[22.53240973, 113.93523495], [22.53242483, 113.93523502], [22.53242482, 113.93525088], [22.53240972, 113.93525082]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "design-west", "component": "column", "footprint": [[22.53259424, 113.9353239], [22.53260934, 113.93532397], [22.53260933, 113.93533983], [22.53259423, 113.93533977]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "zhili-l3", "component": "column", "footprint": [[22.53192279, 113.93562069], [22.53193789, 113.93562076], [22.53193788, 113.93563663], [22.53192277, 113.93563656]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "zhili-l3", "component": "column", "footprint": [[22.53198983, 113.93570913], [22.53200494, 113.9357092], [22.53200492, 113.93572507], [22.53198982, 113.935725]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "zhili-l3", "component": "column", "footprint": [[22.53205688, 113.93579758], [22.53207198, 113.93579764], [22.53207197, 113.93581351], [22.53205687, 113.93581344]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "zhili-l3", "component": "column", "footprint": [[22.53214085, 113.93570979], [22.53215596, 113.93570986], [22.53215594, 113.93572572], [22.53214084, 113.93572566]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "zhili-l3", "component": "column", "footprint": [[22.53222483, 113.93562201], [22.53223993, 113.93562207], [22.53223992, 113.93563794], [22.53222482, 113.93563787]], "baseHeight": 0, "topHeight": 3.6}, {"parent": "zhili-l3", "component": "column", "footprint": [[22.5320068, 113.93548002], [22.53202191, 113.93548008], [22.53202189, 113.93549595], [22.53200679, 113.93549588]], "baseHeight": 0, "topHeight": 3.6}];
    const parts = [...data.buildings, ...components.map(part => ({
      ...data.buildings.find(building=>building.id===part.parent), ...part, id:part.parent
    }))];
    // Reuse the handheld external stair flight beside the raised studio deck.
    const stairTop=[22.53216539903402, 113.93545338111994], stairFoot=[22.532332980472987, 113.93571855966081];
    for(let step=0;step<16;step++){
      const t=step/16, next=(step+1)/16, halfWidth=.000016;
      const at=v=>[stairFoot[0]+(stairTop[0]-stairFoot[0])*v,stairFoot[1]+(stairTop[1]-stairFoot[1])*v];
      const a=at(t),b=at(next);
      parts.push({...data.buildings.find(b=>b.id==='zhili-l3'),component:'stair',baseHeight:0,
        topHeight:(step+1)*3.6/16,
        footprint:[[a[0]-halfWidth,a[1]+halfWidth],[a[0]+halfWidth,a[1]-halfWidth],
          [b[0]+halfWidth,b[1]-halfWidth],[b[0]-halfWidth,b[1]+halfWidth]]});
    }
    const buildings = parts.map((building, index) => {
      const heightMeters = building.topHeight ?? building.heightUnits * FLOOR_HEIGHT_METERS;
      const raised = ['design-west','design-east','zhili-l3'].includes(building.id);
      const baseHeight = building.baseHeight ?? (raised ? 3.6 : 0);
      const base = uniqueFootprint(building.footprint).map((point) => toLocal(point,baseHeight));
      const roof = base.map((point) => ({ ...point, z: heightMeters }));
      const walls = base.map((point, wallIndex) => [
        point,
        base[(wallIndex + 1) % base.length],
        roof[(wallIndex + 1) % roof.length],
        roof[wallIndex],
      ]);
      return { ...building, colorIndex: index, heightMeters, base, roof, walls };
    });
    const scenePoints = buildings.flatMap((building) => building.base);
    const sceneMinX = Math.min(...scenePoints.map((point) => point.x));
    const sceneMaxX = Math.max(...scenePoints.map((point) => point.x));
    const sceneMinY = Math.min(...scenePoints.map((point) => point.y));
    const sceneMaxY = Math.max(...scenePoints.map((point) => point.y));
    const sceneWidthMeters = sceneMaxX - sceneMinX;
    const sceneDepthMeters = sceneMaxY - sceneMinY;
    const maxHeightMeters = Math.max(...buildings.map((building) => building.heightMeters));
    const localCorners = [
      toLocal([data.bounds.minLat, data.bounds.minLon]),
      toLocal([data.bounds.maxLat, data.bounds.maxLon]),
    ];
    return {
      buildings,
      widthMeters: Math.abs(localCorners[1].x - localCorners[0].x),
      depthMeters: Math.abs(localCorners[1].y - localCorners[0].y),
      sceneWidthMeters,
      sceneDepthMeters,
      sceneDiameterMeters: Math.hypot(sceneWidthMeters, sceneDepthMeters),
      maxHeightMeters,
      sceneBounds: { minX: sceneMinX, maxX: sceneMaxX, minY: sceneMinY, maxY: sceneMaxY },
      // This is the shared world origin for the 2D ground substrate and every
      // 3D building.  The z=0 plane has a +Z normal before any scene rotation.
      sceneOrigin: { x: (sceneMinX + sceneMaxX) / 2, y: (sceneMinY + sceneMaxY) / 2, z: 0 },
      groundNormal: { x: 0, y: 0, z: 1 },
      toLocal,
    };
  }

  function presetCamera(name) {
    const presets = {
      free: { rotationX: 0.68, rotationY: 0, rotationZ: -0.72, zoom: 1 },
      top: { rotationX: 0, rotationY: 0, rotationZ: 0, zoom: 1.06 },
      west: { rotationX: 0.96, rotationY: 0, rotationZ: -Math.PI / 2, zoom: 1.02 },
      south: { rotationX: 0.96, rotationY: 0, rotationZ: 0, zoom: 1.02 },
      low: { rotationX: 1.14, rotationY: 0, rotationZ: -0.84, zoom: 1 },
    };
    return { ...presets[name || 'free'] };
  }

  function rotations(camera) {
    // yaw/pitch are accepted only for old saved states; all new interactions
    // write the explicit X/Y/Z rotations below.
    return {
      x: Number.isFinite(camera.rotationX) ? camera.rotationX : (camera.pitch || 0),
      y: Number.isFinite(camera.rotationY) ? camera.rotationY : 0,
      z: Number.isFinite(camera.rotationZ) ? camera.rotationZ : (camera.yaw || 0),
    };
  }

  function rotateX(point, angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return {
      x: point.x,
      y: point.y * cosine + point.z * sine,
      z: -point.y * sine + point.z * cosine,
    };
  }

  function rotateY(point, angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return {
      x: point.x * cosine + point.z * sine,
      y: point.y,
      z: -point.x * sine + point.z * cosine,
    };
  }

  function rotateZ(point, angle) {
    const cosine = Math.cos(angle);
    const sine = Math.sin(angle);
    return {
      x: point.x * cosine - point.y * sine,
      y: point.x * sine + point.y * cosine,
      z: point.z,
    };
  }

  function rotatePoint(point, camera, sceneOrigin) {
    const rotation = rotations(camera);
    // Z → X → Y is an explicit model-group transform around the one common
    // origin. Ground geometry and building base geometry therefore always
    // retain their shared edges, whatever the viewing direction.
    const local = {
      x: point.x - sceneOrigin.x,
      y: point.y - sceneOrigin.y,
      z: point.z - sceneOrigin.z,
    };
    const transformed = rotateY(rotateX(rotateZ(local, rotation.z), rotation.x), rotation.y);
    return { x: transformed.x, screenY: transformed.y, depth: transformed.z };
  }

  let cachedView;
  function createProjection(model, camera, viewport) {
    if(cachedView && cachedView.model===model && cachedView.camera===camera && cachedView.width===viewport.width && cachedView.height===viewport.height)return cachedView.project;
    const scale = Math.min(
      viewport.width / (model.sceneDiameterMeters * 1.2),
      viewport.height / (model.sceneDiameterMeters * 0.92 + model.maxHeightMeters),
    ) * camera.zoom;
    // A yaw/pitch change alters the apparent footprint.  Centering only on the
    // geographic origin leaves a low-angle view stranded at the canvas edge.
    // Frame the actual extruded building group for every camera pose instead.
    const framingPoints = model.buildings.flatMap((building) => [...building.base, ...building.roof])
      .map((point) => rotatePoint(point, camera, model.sceneOrigin));
    const minX = Math.min(...framingPoints.map((point) => point.x));
    const maxX = Math.max(...framingPoints.map((point) => point.x));
    const minScreenY = Math.min(...framingPoints.map((point) => point.screenY));
    const maxScreenY = Math.max(...framingPoints.map((point) => point.screenY));
    const centerX = viewport.width / 2 - ((minX + maxX) / 2) * scale + (camera.panX || 0);
    const centerY = viewport.height / 2 + ((minScreenY + maxScreenY) / 2) * scale + (camera.panY || 0);
    const project = (point) => {
      const transformed = rotatePoint(point, camera, model.sceneOrigin);
      return {
        x: centerX + transformed.x * scale,
        y: centerY - transformed.screenY * scale,
        depth: transformed.depth,
      };
    };
    cachedView={model,camera,width:viewport.width,height:viewport.height,project};
    return project;
  }

  function projectGeoPoint(model, camera, viewport, geoPoint, z = 0) {
    return createProjection(model, camera, viewport)(model.toLocal(geoPoint, z));
  }

  function projectGroundPlane(model, camera, viewport) {
    const margin = Math.max(model.sceneWidthMeters, model.sceneDepthMeters) * 0.32;
    const { minX, maxX, minY, maxY } = model.sceneBounds;
    const project = createProjection(model, camera, viewport);
    return [
      project({ x: minX - margin, y: minY - margin, z: 0 }),
      project({ x: maxX + margin, y: minY - margin, z: 0 }),
      project({ x: maxX + margin, y: maxY + margin, z: 0 }),
      project({ x: minX - margin, y: maxY + margin, z: 0 }),
    ];
  }

  function projectFaces(model, camera, viewport) {
    const project = createProjection(model, camera, viewport);
    const faces = [];
    model.buildings.forEach((building) => {
      building.walls.forEach((wall, wallIndex) => {
        const points = wall.map(project);
        const winding=building.base.reduce((sum,p,i)=>{
          const q=building.base[(i+1)%building.base.length];return sum+p.x*q.y-q.x*p.y;
        },0);
        const cross=(points[1].x-points[0].x)*(points[3].y-points[0].y)
          -(points[1].y-points[0].y)*(points[3].x-points[0].x);
        if(cross*winding>=0)return;
        faces.push({
          buildingId: building.id,
          building,
          kind: 'wall',
          wallIndex,
          points,
          depth: average(points.map((point) => point.depth)),
        });
      });
      const roof = building.roof.map(project);
      faces.push({
        buildingId: building.id,
        building,
        kind: 'roof',
        points: roof,
        depth: average(roof.map((point) => point.depth)),
      });
    });
    return faces.sort((left, right) => left.depth - right.depth);
  }

  function polygonCenter(points) {
    return {
      x: average(points.map((point) => point.x)),
      y: average(points.map((point) => point.y)),
    };
  }

  function cross(left, right) {
    return left.x * right.y - left.y * right.x;
  }

  function rayExitPoint(polygon, origin, direction) {
    const exits = [];
    polygon.forEach((start, index) => {
      const end = polygon[(index + 1) % polygon.length];
      const edge = { x: end.x - start.x, y: end.y - start.y };
      const denominator = cross(direction, edge);
      if (Math.abs(denominator) < 0.00001) return;
      const offset = { x: start.x - origin.x, y: start.y - origin.y };
      const rayDistance = cross(offset, edge) / denominator;
      const edgeDistance = cross(offset, direction) / denominator;
      if (rayDistance >= 0 && edgeDistance >= 0 && edgeDistance <= 1) {
        exits.push({ x: origin.x + direction.x * rayDistance, y: origin.y + direction.y * rayDistance, distance: rayDistance });
      }
    });
    const exit = exits.sort((left, right) => left.distance - right.distance)[0];
    return exit ? { x: exit.x, y: exit.y } : polygon[0];
  }

  function placeExteriorLabel(polygon, reference, labelWidth, labelHeight) {
    const center = polygonCenter(polygon);
    const delta = { x: center.x - reference.x, y: center.y - reference.y };
    const length = Math.hypot(delta.x, delta.y) || 1;
    const direction = { x: delta.x / length, y: delta.y / length };
    const anchor = rayExitPoint(polygon, center, direction);
    const gap = 12;
    return {
      anchor,
      leaderStart: { x: anchor.x + direction.x * 6, y: anchor.y + direction.y * 6 },
      center: {
        x: anchor.x + direction.x * (labelWidth / 2 + gap),
        y: anchor.y + direction.y * (labelHeight / 2 + gap),
      },
      direction,
    };
  }

  function isPointInPolygon(point, polygon) {
    let inside = false;
    for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
      const currentPoint = polygon[index];
      const previousPoint = polygon[previous];
      const intersects = ((currentPoint.y > point.y) !== (previousPoint.y > point.y))
        && (point.x < ((previousPoint.x - currentPoint.x) * (point.y - currentPoint.y))
          / (previousPoint.y - currentPoint.y) + currentPoint.x);
      if (intersects) inside = !inside;
    }
    return inside;
  }

  function pickBuilding(faces, point) {
    const roofs = faces.filter((face) => face.kind === 'roof');
    for (let index = roofs.length - 1; index >= 0; index -= 1) {
      if (isPointInPolygon(point, roofs[index].points)) return roofs[index].buildingId;
    }
    return null;
  }

  const api = { FLOOR_HEIGHT_METERS, buildCampusModel, projectFaces, projectGeoPoint, projectGroundPlane, placeExteriorLabel, pickBuilding, presetCamera };
  if (typeof module !== 'undefined') module.exports = api;
  if (globalScope) globalScope.CanghaiModel = api;
}(typeof window !== 'undefined' ? window : globalThis));