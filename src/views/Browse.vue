<template>
  <main class="browse d-flex flex-column">
    <b-alert v-if="!allowExternalAccess && isExternal" show>{{ $t('errors.noExternalAccess') }}</b-alert>
    <ErrorAlert v-else-if="error" :url="url" :description="errorDescription" :id="errorId" />
    <Loading v-else-if="loading" stretch />
    <StateItems v-else-if="statePage" v-bind="statePage" />
    <component v-else :is="component" />
  </main>
</template>

<script>
import Item from './Item.vue';
import Catalog from './Catalog.vue';
import StateItems from './StateItems.vue';
import { mapGetters } from "vuex";
import { defineComponent } from 'vue';
import BrowseMixin from './BrowseMixin';
import { parseStatePath } from '../dicra-states';

export default defineComponent({
  name: "Browse",
  components: {
    Catalog,
    Item,
    StateItems
  },
  mixins: [
    BrowseMixin
  ],
  computed: {
    ...mapGetters(["isItem"]),
    statePage() {
      return parseStatePath(this.path);
    },
    component() {
      if (this.isItem) {
        return 'Item';
      }
      else {
        return 'Catalog';
      }
    }
  },
  methods: {
    browse(path) {
      // A state page belongs to a collection, so the collection is what gets loaded
      const statePage = parseStatePath(path);
      return BrowseMixin.methods.browse.call(this, statePage ? statePage.collectionPath : path);
    }
  }
});
</script>
