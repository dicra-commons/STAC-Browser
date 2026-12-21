function catchAllString(route) {
  const pathMatch = route.params.pathMatch || '';
  return Array.isArray(pathMatch) ? pathMatch.join("/") : pathMatch;
}

function getPath(route, config) {
  let path = catchAllString(route);
  if (config.allowExternalAccess && path.startsWith("external/")) {
    path = "/" + path;
  }
  return {path};
}

function getRoutes(config) {
  let routes = [];

  if (!config.catalogUrl) {
    routes.push({
      path: "/",
      name: "select",
      component: () => import("../views/SelectDataSource.vue")
    });
    routes.push({
      path: "/search/external/:pathMatch(.*)*",
      name: "search",
      component: () => import("../views/ApiSearch.vue"),
      props: route => {
        const path = catchAllString(route);
        return {
          loadParent: `/external/${path}`
        };
      }
    });
  }
  else {
    routes.push({
      path: "/search",
      name: "search",
      component: () => import("../views/ApiSearch.vue")
    });
  }

  routes.push({
    path: "/auth/logout",
    name: "logout",
    component: () => import("../views/Logout.vue")
  });
  routes.push({
    path: "/auth",
    component: () => import("../views/LoginCallback.vue")
  });

  routes.push({
    path: "/validation/:pathMatch(.*)*",
    name: "validation",
    component: () => import("../views/Validation.vue"),
    props: route => getPath(route, config)
  });

  if (config.showFavorites) {
    routes.push({
      path: "/favorites",
      name: "favorites",
      component: () => import("../views/Favorites.vue")
    });
  }

  // The internal management UI only exists for `transactions: auto | internal`
  // (compare the manager/transactionsAllowInternal getter). Without this the
  // routes stay reachable by direct URL when management is switched off, which
  // renders the editor - read-only, but it still discloses the object and reads
  // as exposed admin functionality in a pen test.
  if (['auto', 'internal'].includes(config.transactions)) {
    routes.push({
      path: "/management/edit/:pathMatch(.*)*",
      name: "managementEdit",
      component: () => import("../views/Edit.vue"),
      props: route => ({
        ...getPath(route, config),
        mode: 'edit'
      })
    });

    routes.push({
      path: "/management/create-item/:pathMatch(.*)*",
      name: "managementCreateItem",
      component: () => import("../views/Edit.vue"),
      props: route => ({
        ...getPath(route, config),
        mode: 'create-item'
      })
    });

    routes.push({
      path: "/management/create-collection/:pathMatch(.*)*",
      name: "managementCreateCollection",
      component: () => import("../views/Edit.vue"),
      props: route => ({
        ...getPath(route, config),
        mode: 'create-collection'
      })
    });
  }

  routes.push({
    path: "/:pathMatch(.*)*",
    name: "browse",
    component: () => import("../views/Browse.vue"),
    props: route => getPath(route, config)
  });

  // if you add new routes that may include .../external/... in the path make sure
  // to add the new path prefix to the externalBrowserPathRE regexp in utils.js

  return routes;
}

export default getRoutes;
